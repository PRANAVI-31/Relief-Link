package com.relieflink.backend.service.workflow;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.Hibernate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.relieflink.backend.dto.audit.AuditEventResponse;
import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.dispatch.DispatchResponse;
import com.relieflink.backend.dto.volunteer.VolunteerActivityResponse;
import com.relieflink.backend.dto.volunteer.VolunteerApplicationResponse;
import com.relieflink.backend.dto.volunteer.VolunteerApplicationReviewRequest;
import com.relieflink.backend.dto.volunteer.VolunteerAvailabilityRequest;
import com.relieflink.backend.dto.volunteer.VolunteerProfileRequest;
import com.relieflink.backend.dto.volunteer.VolunteerProfileResponse;
import com.relieflink.backend.entity.AccountStatus;
import com.relieflink.backend.entity.CoordinatorVerificationStatus;
import com.relieflink.backend.entity.DeliveryProofStatus;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.DispatchTask;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.entity.VolunteerApplication;
import com.relieflink.backend.entity.VolunteerAvailabilityStatus;
import com.relieflink.backend.entity.VolunteerProfile;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.repository.AuditEventRepository;
import com.relieflink.backend.repository.DeliveryProofRepository;
import com.relieflink.backend.repository.DispatchTaskRepository;
import com.relieflink.backend.repository.UserRepository;
import com.relieflink.backend.repository.VolunteerApplicationRepository;
import com.relieflink.backend.repository.VolunteerProfileRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class VolunteerWorkflowService {

    private final VolunteerProfileRepository volunteerRepository;
    private final VolunteerApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final DeliveryProofRepository deliveryProofRepository;
    private final AuditEventRepository auditEventRepository;
    private final DocumentStorageService documentStorageService;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;

    public VolunteerWorkflowService(
            VolunteerProfileRepository volunteerRepository,
            VolunteerApplicationRepository applicationRepository,
            UserRepository userRepository,
            DispatchTaskRepository dispatchTaskRepository,
            DeliveryProofRepository deliveryProofRepository,
            AuditEventRepository auditEventRepository,
            DocumentStorageService documentStorageService,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService) {
        this.volunteerRepository = volunteerRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.deliveryProofRepository = deliveryProofRepository;
        this.auditEventRepository = auditEventRepository;
        this.documentStorageService = documentStorageService;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
    }

    @Transactional
    public VolunteerProfileResponse upsertMyProfile(VolunteerProfileRequest req) {
        User user = securityUtils.getCurrentUser();
        VolunteerProfile profile = volunteerRepository.findByUser_UserId(user.getUserId())
                .orElseGet(() -> {
                    VolunteerProfile p = new VolunteerProfile();
                    p.setUser(user);
                    return p;
                });

        profile.setAge(req.age());
        profile.setAddress(req.address());
        profile.setCity(req.city());
        profile.setState(req.state());
        profile.setSkills(req.skills());
        profile.setAvailability(req.availability());
        profile.setExperience(req.experience());
        profile.setEmergencyContact(req.emergencyContact());
        if (req.idProofType() != null && !req.idProofType().isBlank()) {
            profile.setIdProofType(req.idProofType().trim().toUpperCase());
        }
        if (req.idProofNumber() != null && !req.idProofNumber().isBlank()) {
            String normalized = normalizeAndValidateIdProof(profile.getIdProofType(), req.idProofNumber());
            profile.setIdProofNumber(normalized);
        }
        if (req.availabilityStatus() != null) {
            profile.setAvailabilityStatus(req.availabilityStatus());
        }

        VolunteerProfile saved = volunteerRepository.save(profile);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public VolunteerProfileResponse getMyProfile() {
        Long userId = securityUtils.getCurrentUserId();
        VolunteerProfile profile = volunteerRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found for current user"));
        return toResponse(profile);
    }

    @Transactional
    public VolunteerProfileResponse updateMyAvailability(VolunteerAvailabilityRequest req) {
        User user = securityUtils.getCurrentUser();
        VolunteerProfile profile = volunteerRepository.findByUser_UserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Create your volunteer profile before updating availability"));
        profile.setAvailabilityStatus(req.availabilityStatus());
        VolunteerProfile saved = volunteerRepository.save(profile);

        auditTrailService.record(user, "VOLUNTEER_PROFILE", saved.getProfileId(),
                "VOLUNTEER_AVAILABILITY_UPDATED",
                "Availability set to " + saved.getAvailabilityStatus());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<VolunteerProfileResponse> listVolunteers(
            VolunteerAvailabilityStatus availabilityStatus,
            String city,
            String q,
            Pageable pageable) {

        Specification<VolunteerProfile> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (availabilityStatus != null) {
                predicates.add(cb.equal(root.get("availabilityStatus"), availabilityStatus));
            }
            if (city != null && !city.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("city")), "%" + city.trim().toLowerCase() + "%"));
            }
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("skills")), pattern),
                        cb.like(cb.lower(root.get("city")), pattern),
                        cb.like(cb.lower(root.get("user").get("fullName")), pattern)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<VolunteerProfile> page = volunteerRepository.findAll(spec, pageable);
        return PageResponse.from(page, this::toResponse);
    }

    @Transactional(readOnly = true)
    public VolunteerApplicationResponse getMyApplication() {
        Long userId = securityUtils.getCurrentUserId();
        VolunteerApplication app = applicationRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer application not found for current user"));
        return toApplicationResponse(app);
    }

    @Transactional(readOnly = true)
    public PageResponse<VolunteerApplicationResponse> listApplications(
            CoordinatorVerificationStatus status, Pageable pageable) {
        Specification<VolunteerApplication> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(cb.equal(root.get("verificationStatus"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<VolunteerApplication> page = applicationRepository.findAll(spec, pageable);
        return PageResponse.from(page, this::toApplicationResponse);
    }

    @Transactional
    public VolunteerApplicationResponse reviewApplication(
            Long applicationId, VolunteerApplicationReviewRequest req) {
        if (req.verificationStatus() == CoordinatorVerificationStatus.PENDING) {
            throw new BadRequestException("Review status must be APPROVED or REJECTED");
        }
        if (req.verificationStatus() == CoordinatorVerificationStatus.REJECTED
                && (req.reviewRemarks() == null || req.reviewRemarks().isBlank())) {
            throw new BadRequestException("Review remarks are required when rejecting a volunteer application");
        }

        User admin = securityUtils.getCurrentUser();
        VolunteerApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Volunteer application not found with ID: " + applicationId));
        if (app.getVerificationStatus() != CoordinatorVerificationStatus.PENDING) {
            throw new ConflictException(
                    "Volunteer application has already been reviewed (status: " + app.getVerificationStatus() + ")");
        }

        app.setVerificationStatus(req.verificationStatus());
        app.setReviewedBy(admin);
        app.setReviewedAt(LocalDateTime.now());
        app.setReviewRemarks(req.reviewRemarks());
        VolunteerApplication saved = applicationRepository.save(app);

        User applicant = (User) Hibernate.unproxy(saved.getUser());
        if (applicant != null && applicant.getRole() == Role.VOLUNTEER) {
            if (req.verificationStatus() == CoordinatorVerificationStatus.APPROVED) {
                applicant.setAccountStatus(AccountStatus.ACTIVE);
            } else if (req.verificationStatus() == CoordinatorVerificationStatus.REJECTED) {
                applicant.setAccountStatus(AccountStatus.BLOCKED);
            }
            userRepository.save(applicant);
        }

        auditTrailService.record(admin, "VOLUNTEER_APPLICATION", saved.getApplicationId(),
                "VOLUNTEER_APPLICATION_" + req.verificationStatus().name(),
                "Reviewed volunteer application for user ID " + saved.getUser().getUserId());
        return toApplicationResponse(saved);
    }

    @Transactional(readOnly = true)
    public DocumentStorageService.DownloadedFile downloadApplicationDocument(Long applicationId) {
        VolunteerApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Volunteer application not found with ID: " + applicationId));
        return documentStorageService.loadLatest("volunteer", app.getUser().getUserId(), "volunteer-doc");
    }

    @Transactional(readOnly = true)
    public VolunteerActivityResponse getVolunteerActivity(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer user not found with ID: " + userId));
        if (user.getRole() != Role.VOLUNTEER) {
            throw new BadRequestException("User ID " + userId + " is not a VOLUNTEER account");
        }
        VolunteerProfile profile = volunteerRepository.findByUser_UserId(userId).orElse(null);
        LocalDateTime now = LocalDateTime.now();

        List<DispatchTask> tasks = dispatchTaskRepository.findByVolunteer_User_UserIdOrderByDispatchIdDesc(userId);
        long pending = 0, accepted = 0, pickedUp = 0, delivered = 0, declined = 0, cancelled = 0, overdue = 0;
        for (DispatchTask t : tasks) {
            switch (t.getStatus()) {
                case pending -> pending++;
                case accepted -> accepted++;
                case picked_up -> pickedUp++;
                case delivered -> delivered++;
                case declined -> declined++;
                case cancelled -> cancelled++;
            }
            boolean isActive = t.getStatus() == DispatchStatus.pending
                    || t.getStatus() == DispatchStatus.accepted
                    || t.getStatus() == DispatchStatus.picked_up;
            if (isActive && t.getPlannedAt() != null && t.getPlannedAt().isBefore(now)) {
                overdue++;
            }
        }
        long verified = deliveryProofRepository.countByDispatch_Volunteer_User_UserIdAndVerificationStatus(
                userId, DeliveryProofStatus.verified);

        List<DispatchResponse> taskDtos = tasks.stream().limit(25)
                .map(t -> DispatchResponse.from(t, now)).toList();
        List<AuditEventResponse> actions = auditEventRepository.findTop25ByActor_UserIdOrderByAuditIdDesc(userId)
                .stream().map(AuditEventResponse::from).toList();

        return new VolunteerActivityResponse(
                user.getUserId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                profile != null ? profile.getCity() : null,
                profile != null && profile.getAvailabilityStatus() != null
                        ? profile.getAvailabilityStatus().name() : null,
                tasks.size(),
                pending, accepted, pickedUp, delivered, declined, cancelled, overdue, verified,
                taskDtos,
                actions
        );
    }

    @Transactional(readOnly = true)
    public DocumentStorageService.DownloadedFile downloadVerificationDocument(Long userId) {
        return documentStorageService.loadLatest("volunteer", userId, "volunteer-doc");
    }

    public static String normalizeAndValidateIdProof(String idProofType, String rawNumber) {
        if (idProofType == null || idProofType.isBlank()) {
            throw new BadRequestException("ID proof type is required (AADHAAR, DRIVING_LICENSE, VOTER_ID, PASSPORT, or OTHER)");
        }
        if (rawNumber == null || rawNumber.isBlank()) {
            throw new BadRequestException("ID proof number (e.g., Aadhaar number) is required");
        }
        String type = idProofType.trim().toUpperCase();
        String compact = rawNumber.trim().replaceAll("[\\s-]+", "");
        if ("AADHAAR".equals(type)) {
            if (!compact.matches("^\\d{12}$")) {
                throw new BadRequestException("Aadhaar number must be exactly 12 digits");
            }
            return compact;
        }
        if (!compact.matches("^[A-Za-z0-9]{5,30}$")) {
            throw new BadRequestException("ID proof number must be 5–30 letters or digits");
        }
        return compact.toUpperCase();
    }

    private VolunteerProfileResponse toResponse(VolunteerProfile v) {
        Long userId = v.getUser() != null ? v.getUser().getUserId() : null;
        boolean hasDoc = userId != null && documentStorageService.hasDocument("volunteer", userId);
        long total = userId != null ? dispatchTaskRepository.countByVolunteer_User_UserId(userId) : 0L;
        long active = userId != null
                ? dispatchTaskRepository.countByVolunteer_User_UserIdAndStatus(userId, DispatchStatus.pending)
                    + dispatchTaskRepository.countByVolunteer_User_UserIdAndStatus(userId, DispatchStatus.accepted)
                    + dispatchTaskRepository.countByVolunteer_User_UserIdAndStatus(userId, DispatchStatus.picked_up)
                : 0L;
        long delivered = userId != null
                ? dispatchTaskRepository.countByVolunteer_User_UserIdAndStatus(userId, DispatchStatus.delivered) : 0L;
        long declined = userId != null
                ? dispatchTaskRepository.countByVolunteer_User_UserIdAndStatus(userId, DispatchStatus.declined) : 0L;
        return VolunteerProfileResponse.from(v, hasDoc, total, active, delivered, declined);
    }

    private VolunteerApplicationResponse toApplicationResponse(VolunteerApplication a) {
        if (a.getUser() == null) {
            return VolunteerApplicationResponse.from(a, null, false);
        }
        Long userId = a.getUser().getUserId();
        VolunteerProfile profile = volunteerRepository.findByUser_UserId(userId).orElse(null);
        boolean hasDoc = documentStorageService.hasDocument("volunteer", userId);
        return VolunteerApplicationResponse.from(a, profile, hasDoc);
    }
}
