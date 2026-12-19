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

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.coordinator.CoordinatorApplicationResponse;
import com.relieflink.backend.dto.coordinator.CoordinatorApplicationReviewRequest;
import com.relieflink.backend.dto.coordinator.CoordinatorProfileRequest;
import com.relieflink.backend.dto.coordinator.CoordinatorProfileResponse;
import com.relieflink.backend.dto.coordinator.CoordinatorRegionRequest;
import com.relieflink.backend.entity.CoordinatorApplication;
import com.relieflink.backend.entity.CoordinatorProfile;
import com.relieflink.backend.entity.CoordinatorVerificationStatus;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.repository.CoordinatorApplicationRepository;
import com.relieflink.backend.repository.CoordinatorProfileRepository;
import com.relieflink.backend.repository.PartnerOrganizationRepository;
import com.relieflink.backend.repository.UserRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class CoordinatorWorkflowService {

    private final CoordinatorProfileRepository profileRepository;
    private final CoordinatorApplicationRepository applicationRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final UserRepository userRepository;
    private final DocumentStorageService documentStorageService;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;

    public CoordinatorWorkflowService(
            CoordinatorProfileRepository profileRepository,
            CoordinatorApplicationRepository applicationRepository,
            PartnerOrganizationRepository partnerRepository,
            UserRepository userRepository,
            DocumentStorageService documentStorageService,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService) {
        this.profileRepository = profileRepository;
        this.applicationRepository = applicationRepository;
        this.partnerRepository = partnerRepository;
        this.userRepository = userRepository;
        this.documentStorageService = documentStorageService;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
    }

    @Transactional
    public CoordinatorProfileResponse upsertMyProfile(CoordinatorProfileRequest req) {
        User user = securityUtils.getCurrentUser();
        CoordinatorProfile profile = profileRepository.findByUser_UserId(user.getUserId())
                .orElseGet(() -> {
                    CoordinatorProfile p = new CoordinatorProfile();
                    p.setUser(user);
                    return p;
                });

        profile.setPhoneNumber(req.phoneNumber());
        profile.setOrganizationName(req.organizationName());
        profile.setDesignation(req.designation());
        profile.setRegistrationNumber(req.registrationNumber());
        // Once approved by Admin, serviceArea (region) is managed by Admin so coordinators cannot self-reassign.
        boolean isApproved = applicationRepository.findByUser_UserId(user.getUserId())
                .map(a -> a.getVerificationStatus() == CoordinatorVerificationStatus.APPROVED)
                .orElse(false);
        if (!isApproved || profile.getServiceArea() == null || profile.getServiceArea().isBlank()) {
            profile.setServiceArea(req.serviceArea());
        }
        profile.setDocumentReference(req.documentReference());

        CoordinatorProfile saved = profileRepository.save(profile);
        return CoordinatorProfileResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public CoordinatorProfileResponse getMyProfile() {
        Long userId = securityUtils.getCurrentUserId();
        CoordinatorProfile profile = profileRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Coordinator profile not found for current user"));
        return CoordinatorProfileResponse.from(profile);
    }

    @Transactional
    public CoordinatorApplicationResponse submitApplication() {
        User user = securityUtils.getCurrentUser();
        if (user.getRole() != Role.COORDINATOR) {
            throw new ConflictException("Only COORDINATOR accounts can submit a coordinator verification application");
        }
        if (applicationRepository.existsByUser_UserId(user.getUserId())) {
            throw new ConflictException("Coordinator application already exists for this user");
        }
        CoordinatorApplication app = new CoordinatorApplication();
        app.setUser(user);
        app.setVerificationStatus(CoordinatorVerificationStatus.PENDING);

        CoordinatorApplication saved = applicationRepository.save(app);
        auditTrailService.record(user, "COORDINATOR_APPLICATION", saved.getApplicationId(),
                "COORDINATOR_APPLICATION_SUBMITTED", "Submitted coordinator verification application");
        return toApplicationResponse(saved);
    }

    @Transactional(readOnly = true)
    public CoordinatorApplicationResponse getMyApplication() {
        Long userId = securityUtils.getCurrentUserId();
        CoordinatorApplication app = applicationRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Coordinator application not found for current user"));
        return toApplicationResponse(app);
    }

    @Transactional(readOnly = true)
    public PageResponse<CoordinatorApplicationResponse> listApplications(
            CoordinatorVerificationStatus status, Pageable pageable) {
        Specification<CoordinatorApplication> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(cb.equal(root.get("verificationStatus"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<CoordinatorApplication> page = applicationRepository.findAll(spec, pageable);
        return PageResponse.from(page, this::toApplicationResponse);
    }

    @Transactional(readOnly = true)
    public DocumentStorageService.DownloadedFile downloadApplicationDocument(Long applicationId) {
        CoordinatorApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Coordinator application not found with ID: " + applicationId));
        return documentStorageService.loadLatest("coordinator", app.getUser().getUserId(), "coordinator-doc");
    }

    private CoordinatorApplicationResponse toApplicationResponse(CoordinatorApplication app) {
        if (app.getUser() == null) {
            return CoordinatorApplicationResponse.from(app);
        }
        Long userId = app.getUser().getUserId();
        CoordinatorProfile profile = profileRepository.findByUser_UserId(userId).orElse(null);
        boolean hasDoc = documentStorageService.hasDocument("coordinator", userId);
        return CoordinatorApplicationResponse.from(app, profile, hasDoc);
    }

    @Transactional
    public CoordinatorApplicationResponse reviewApplication(Long applicationId, CoordinatorApplicationReviewRequest req) {
        if (req.verificationStatus() == CoordinatorVerificationStatus.PENDING) {
            throw new BadRequestException("Review status must be APPROVED or REJECTED");
        }
        if (req.verificationStatus() == CoordinatorVerificationStatus.REJECTED
                && (req.reviewRemarks() == null || req.reviewRemarks().isBlank())) {
            throw new BadRequestException("Review remarks are required when rejecting an application");
        }
        User admin = securityUtils.getCurrentUser();
        CoordinatorApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Coordinator application not found with ID: " + applicationId));
        if (app.getVerificationStatus() != CoordinatorVerificationStatus.PENDING) {
            throw new ConflictException(
                    "Coordinator application has already been reviewed (status: " + app.getVerificationStatus() + ")");
        }

        app.setVerificationStatus(req.verificationStatus());
        app.setReviewedBy(admin);
        app.setReviewedAt(LocalDateTime.now());
        app.setReviewRemarks(req.reviewRemarks());
        CoordinatorApplication saved = applicationRepository.save(app);

        User applicant = (User) Hibernate.unproxy(saved.getUser());
        if (applicant != null && applicant.getRole() == Role.COORDINATOR) {
            if (req.verificationStatus() == CoordinatorVerificationStatus.APPROVED) {
                applicant.setAccountStatus(com.relieflink.backend.entity.AccountStatus.ACTIVE);
                if (req.assignedServiceArea() != null && !req.assignedServiceArea().isBlank()) {
                    CoordinatorProfile profile = profileRepository.findByUser_UserId(applicant.getUserId())
                            .orElseGet(() -> {
                                CoordinatorProfile p = new CoordinatorProfile();
                                p.setUser(applicant);
                                p.setPhoneNumber(applicant.getPhoneNumber());
                                return p;
                            });
                    profile.setServiceArea(req.assignedServiceArea().trim());
                    profileRepository.save(profile);
                }
            } else if (req.verificationStatus() == CoordinatorVerificationStatus.REJECTED) {
                applicant.setAccountStatus(com.relieflink.backend.entity.AccountStatus.BLOCKED);
            }
            userRepository.save(applicant);
        }

        auditTrailService.record(admin, "COORDINATOR_APPLICATION", saved.getApplicationId(),
                "COORDINATOR_APPLICATION_" + req.verificationStatus().name(),
                "Reviewed coordinator application for user ID " + saved.getUser().getUserId()
                        + (req.assignedServiceArea() != null && !req.assignedServiceArea().isBlank()
                            ? " (assigned region: " + req.assignedServiceArea().trim() + ")"
                            : ""));
        return toApplicationResponse(saved);
    }

    @Transactional
    public CoordinatorApplicationResponse assignRegion(Long applicationId, CoordinatorRegionRequest req) {
        User admin = securityUtils.getCurrentUser();
        CoordinatorApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Coordinator application not found with ID: " + applicationId));
        User applicant = (User) Hibernate.unproxy(app.getUser());
        CoordinatorProfile profile = profileRepository.findByUser_UserId(applicant.getUserId())
                .orElseGet(() -> {
                    CoordinatorProfile p = new CoordinatorProfile();
                    p.setUser(applicant);
                    p.setPhoneNumber(applicant.getPhoneNumber());
                    return p;
                });
        String previous = profile.getServiceArea();
        String next = req.serviceArea().trim();
        profile.setServiceArea(next);
        profileRepository.save(profile);

        auditTrailService.record(admin, "COORDINATOR_PROFILE", profile.getProfileId(),
                "COORDINATOR_REGION_ASSIGNED",
                "Assigned region '" + next + "' (previous: '" + (previous != null ? previous : "none")
                        + "') to coordinator user ID " + applicant.getUserId());
        return toApplicationResponse(app);
    }
}
