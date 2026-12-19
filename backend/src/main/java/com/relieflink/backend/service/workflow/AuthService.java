package com.relieflink.backend.service.workflow;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.relieflink.backend.dto.auth.AuthResponse;
import com.relieflink.backend.dto.auth.LoginRequest;
import com.relieflink.backend.dto.auth.RegisterRequest;
import com.relieflink.backend.dto.user.UserResponse;
import com.relieflink.backend.entity.AccountStatus;
import com.relieflink.backend.entity.CoordinatorApplication;
import com.relieflink.backend.entity.CoordinatorProfile;
import com.relieflink.backend.entity.CoordinatorVerificationStatus;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.entity.VolunteerApplication;
import com.relieflink.backend.entity.VolunteerAvailabilityStatus;
import com.relieflink.backend.entity.VolunteerProfile;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.repository.CoordinatorApplicationRepository;
import com.relieflink.backend.repository.CoordinatorProfileRepository;
import com.relieflink.backend.repository.UserRepository;
import com.relieflink.backend.repository.VolunteerApplicationRepository;
import com.relieflink.backend.repository.VolunteerProfileRepository;
import com.relieflink.backend.security.CustomUserDetails;
import com.relieflink.backend.security.JwtService;
import com.relieflink.backend.security.SecurityUtils;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CoordinatorApplicationRepository coordinatorApplicationRepository;
    private final CoordinatorProfileRepository coordinatorProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final VolunteerApplicationRepository volunteerApplicationRepository;
    private final DocumentStorageService documentStorageService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;

    public AuthService(
            UserRepository userRepository,
            CoordinatorApplicationRepository coordinatorApplicationRepository,
            CoordinatorProfileRepository coordinatorProfileRepository,
            VolunteerProfileRepository volunteerProfileRepository,
            VolunteerApplicationRepository volunteerApplicationRepository,
            DocumentStorageService documentStorageService,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService) {
        this.userRepository = userRepository;
        this.coordinatorApplicationRepository = coordinatorApplicationRepository;
        this.coordinatorProfileRepository = coordinatorProfileRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.volunteerApplicationRepository = volunteerApplicationRepository;
        this.documentStorageService = documentStorageService;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.role() == Role.ADMIN) {
            throw new ForbiddenException("ADMIN role cannot be self-assigned during registration");
        }
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        boolean requiresAdminApprovalBeforeLogin =
                request.role() == Role.COORDINATOR || request.role() == Role.VOLUNTEER;

        User user = createUser(
                request.fullName(), normalizedEmail, request.phoneNumber(), request.password(),
                request.role(), requiresAdminApprovalBeforeLogin);
        User saved = userRepository.save(user);
        auditTrailService.record(saved, "USER", saved.getUserId(), "USER_REGISTERED",
                "User registered with role " + saved.getRole()
                        + (requiresAdminApprovalBeforeLogin ? " (pending admin verification)" : " (partner onboarding)"));

        if (saved.getRole() == Role.COORDINATOR) {
            createPendingCoordinatorApplication(saved);
        } else if (saved.getRole() == Role.VOLUNTEER) {
            createPendingVolunteerApplication(saved);
        }

        if (requiresAdminApprovalBeforeLogin) {
            return pendingResponse(saved);
        }

        CustomUserDetails details = new CustomUserDetails(saved);
        String token = jwtService.generateToken(details);
        return AuthResponse.bearer(token, jwtService.getExpirationMs(), UserResponse.from(saved));
    }

    @Transactional
    public AuthResponse registerWithDetails(
            String fullName,
            String email,
            String phoneNumber,
            String password,
            Role role,
            // Coordinator profile fields
            String organizationName,
            String designation,
            String registrationNumber,
            String serviceArea,
            // Volunteer profile fields
            Integer age,
            String address,
            String city,
            String state,
            String skills,
            String availability,
            String experience,
            String emergencyContact,
            String idProofType,
            String idProofNumber,
            // Optional/required verification document
            MultipartFile document) {

        if (role == null) {
            throw new BadRequestException("Role is required");
        }
        if (role == Role.ADMIN) {
            throw new ForbiddenException("ADMIN role cannot be self-assigned during registration");
        }
        validateAccountFields(fullName, email, phoneNumber, password);

        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        // Validate role-specific fields before persisting anything.
        if (role == Role.COORDINATOR) {
            if (isBlank(organizationName)) {
                throw new BadRequestException("Organization name is required for coordinator registration");
            }
            if (isBlank(designation)) {
                throw new BadRequestException("Designation is required for coordinator registration");
            }
            if (isBlank(serviceArea)) {
                throw new BadRequestException("Service area is required for coordinator registration");
            }
            if (document == null || document.isEmpty()) {
                throw new BadRequestException("Coordinator verification document (ID / authorization letter) is required");
            }
        } else if (role == Role.VOLUNTEER) {
            if (age == null || age < 18 || age > 100) {
                throw new BadRequestException("Volunteer age must be between 18 and 100");
            }
            if (isBlank(city) || isBlank(state)) {
                throw new BadRequestException("City and state are required for volunteer registration");
            }
            if (isBlank(skills)) {
                throw new BadRequestException("Skills are required for volunteer registration");
            }
            if (isBlank(emergencyContact) || !emergencyContact.trim().matches("^[0-9+\\-]{7,15}$")) {
                throw new BadRequestException("Valid emergency contact number (7-15 digits) is required");
            }
            VolunteerWorkflowService.normalizeAndValidateIdProof(idProofType, idProofNumber);
            if (document == null || document.isEmpty()) {
                throw new BadRequestException("Volunteer ID verification document (PDF, PNG, or JPEG) is required");
            }
        }

        boolean requiresAdminApproval = role == Role.COORDINATOR || role == Role.VOLUNTEER;
        User saved = userRepository.save(
                createUser(fullName, normalizedEmail, phoneNumber, password, role, requiresAdminApproval));

        DocumentStorageService.StoredFile stored = null;
        try {
            if (role == Role.COORDINATOR) {
                stored = documentStorageService.storeVerificationDocument("coordinator", saved.getUserId(), document);

                CoordinatorProfile profile = new CoordinatorProfile();
                profile.setUser(saved);
                profile.setPhoneNumber(phoneNumber.trim());
                profile.setOrganizationName(organizationName.trim());
                profile.setDesignation(designation.trim());
                profile.setRegistrationNumber(trimOrNull(registrationNumber));
                profile.setServiceArea(serviceArea.trim());
                profile.setDocumentReference(stored.relativePath());
                coordinatorProfileRepository.save(profile);

                createPendingCoordinatorApplication(saved);
                auditTrailService.record(saved, "USER", saved.getUserId(), "COORDINATOR_REGISTERED_WITH_DOC",
                        "Coordinator registered with profile & verification document (pending admin review)");
                return pendingResponse(saved);
            }

            if (role == Role.VOLUNTEER) {
                stored = documentStorageService.storeVerificationDocument("volunteer", saved.getUserId(), document);

                VolunteerProfile profile = new VolunteerProfile();
                profile.setUser(saved);
                profile.setAge(age);
                profile.setAddress(trimOrNull(address));
                profile.setCity(city.trim());
                profile.setState(state.trim());
                profile.setSkills(skills.trim());
                profile.setAvailability(trimOrNull(availability));
                profile.setExperience(trimOrNull(experience));
                profile.setEmergencyContact(emergencyContact.trim());
                profile.setIdProofType(idProofType.trim().toUpperCase());
                profile.setIdProofNumber(
                        VolunteerWorkflowService.normalizeAndValidateIdProof(idProofType, idProofNumber));
                profile.setDocumentReference(stored.relativePath());
                profile.setAvailabilityStatus(VolunteerAvailabilityStatus.UNAVAILABLE);
                volunteerProfileRepository.save(profile);

                createPendingVolunteerApplication(saved);
                auditTrailService.record(saved, "USER", saved.getUserId(), "VOLUNTEER_REGISTERED_WITH_DOC",
                        "Volunteer registered with profile, ID proof & verification document (pending admin review)");
                return pendingResponse(saved);
            }

            // PARTNER onboarding
            auditTrailService.record(saved, "USER", saved.getUserId(), "USER_REGISTERED",
                    "Partner user registered (onboarding)");
            CustomUserDetails details = new CustomUserDetails(saved);
            String token = jwtService.generateToken(details);
            return AuthResponse.bearer(token, jwtService.getExpirationMs(), UserResponse.from(saved));
        } catch (RuntimeException ex) {
            if (stored != null) {
                documentStorageService.deleteQuietly(stored.absolutePath());
            }
            throw ex;
        }
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password()));

        CustomUserDetails details = (CustomUserDetails) auth.getPrincipal();
        User user = userRepository.findById(details.getUserId()).orElseThrow();
        auditTrailService.record(user, "USER", user.getUserId(), "USER_LOGIN", "User logged in");

        String token = jwtService.generateToken(details);
        return AuthResponse.bearer(token, jwtService.getExpirationMs(), UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser() {
        return UserResponse.from(securityUtils.getCurrentUser());
    }

    private User createUser(
            String fullName,
            String normalizedEmail,
            String phoneNumber,
            String password,
            Role role,
            boolean pendingApproval) {
        User user = new User();
        user.setFullName(fullName.trim());
        user.setEmail(normalizedEmail);
        user.setPhoneNumber(phoneNumber.trim());
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        user.setAccountStatus(pendingApproval ? AccountStatus.INACTIVE : AccountStatus.ACTIVE);
        user.setEmailVerified(false);
        return user;
    }

    private void createPendingCoordinatorApplication(User saved) {
        CoordinatorApplication app = new CoordinatorApplication();
        app.setUser(saved);
        app.setVerificationStatus(CoordinatorVerificationStatus.PENDING);
        CoordinatorApplication savedApp = coordinatorApplicationRepository.save(app);
        auditTrailService.record(saved, "COORDINATOR_APPLICATION", savedApp.getApplicationId(),
                "COORDINATOR_APPLICATION_SUBMITTED",
                "Auto-submitted coordinator verification application on registration");
    }

    private void createPendingVolunteerApplication(User saved) {
        VolunteerApplication app = new VolunteerApplication();
        app.setUser(saved);
        app.setVerificationStatus(CoordinatorVerificationStatus.PENDING);
        VolunteerApplication savedApp = volunteerApplicationRepository.save(app);
        auditTrailService.record(saved, "VOLUNTEER_APPLICATION", savedApp.getApplicationId(),
                "VOLUNTEER_APPLICATION_SUBMITTED",
                "Auto-submitted volunteer verification application on registration");
    }

    private AuthResponse pendingResponse(User saved) {
        String roleLabel = saved.getRole() == Role.COORDINATOR ? "Coordinator" : "Volunteer";
        return AuthResponse.pendingApproval(
                UserResponse.from(saved),
                roleLabel + " account and verification documents submitted for administrator review. You can sign in once approved.");
    }

    private void validateAccountFields(String fullName, String email, String phoneNumber, String password) {
        if (isBlank(fullName) || fullName.trim().length() > 100) {
            throw new BadRequestException("Full name is required (max 100 characters)");
        }
        if (isBlank(email) || !email.trim().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new BadRequestException("Valid email address is required");
        }
        if (isBlank(phoneNumber) || !phoneNumber.trim().matches("^[0-9+\\-]{7,15}$")) {
            throw new BadRequestException("Phone number must be 7-15 digits");
        }
        if (password == null || password.length() < 8 || password.length() > 72) {
            throw new BadRequestException("Password must be between 8 and 72 characters");
        }
    }

    private boolean isBlank(String val) {
        return val == null || val.isBlank();
    }

    private String trimOrNull(String val) {
        return (val == null || val.isBlank()) ? null : val.trim();
    }
}
