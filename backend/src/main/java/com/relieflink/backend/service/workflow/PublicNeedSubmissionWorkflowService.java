package com.relieflink.backend.service.workflow;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.common.SafetyNoticeResponse;
import com.relieflink.backend.dto.submission.PublicNeedSubmissionRequest;
import com.relieflink.backend.dto.submission.PublicNeedSubmissionResponse;
import com.relieflink.backend.dto.submission.PublicNeedSubmissionReviewRequest;
import com.relieflink.backend.dto.submission.PublicNeedSummaryResponse;
import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.NeedUrgency;
import com.relieflink.backend.entity.PublicNeedSubmission;
import com.relieflink.backend.entity.SubmissionStatus;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.PublicNeedSubmissionRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class PublicNeedSubmissionWorkflowService {

    private final PublicNeedSubmissionRepository submissionRepository;
    private final AidNeedRepository aidNeedRepository;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;

    public PublicNeedSubmissionWorkflowService(
            PublicNeedSubmissionRepository submissionRepository,
            AidNeedRepository aidNeedRepository,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService) {
        this.submissionRepository = submissionRepository;
        this.aidNeedRepository = aidNeedRepository;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
    }

    @Transactional
    public PublicNeedSubmissionResponse submit(PublicNeedSubmissionRequest req) {
        PublicNeedSubmission submission = new PublicNeedSubmission();
        submission.setSubmitterName(req.submitterName().trim());
        submission.setContactNumber(req.contactNumber().trim());
        submission.setCategory(req.category().trim());
        submission.setQuantity(req.quantity());
        submission.setUnit(req.unit().trim());
        submission.setUrgency(req.urgency() != null ? req.urgency() : NeedUrgency.MEDIUM);
        submission.setArea(req.area().trim());
        submission.setPeopleAffected(req.peopleAffected());
        submission.setDescription(req.description());
        submission.setStatus(SubmissionStatus.PENDING);

        PublicNeedSubmission saved = submissionRepository.save(submission);
        return PublicNeedSubmissionResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<PublicNeedSubmissionResponse> listSubmissions(
            SubmissionStatus status, String category, String area, NeedUrgency urgency, Pageable pageable) {

        Specification<PublicNeedSubmission> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("category")), "%" + category.trim().toLowerCase() + "%"));
            }
            if (area != null && !area.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("area")), "%" + area.trim().toLowerCase() + "%"));
            }
            if (urgency != null) {
                predicates.add(cb.equal(root.get("urgency"), urgency));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<PublicNeedSubmission> page = submissionRepository.findAll(spec, pageable);
        return PageResponse.from(page, PublicNeedSubmissionResponse::from);
    }

    @Transactional(readOnly = true)
    public PublicNeedSubmissionResponse getById(Long submissionId) {
        PublicNeedSubmission submission = findOrThrow(submissionId);
        return PublicNeedSubmissionResponse.from(submission);
    }

    @Transactional
    public PublicNeedSubmissionResponse reviewSubmission(Long submissionId, PublicNeedSubmissionReviewRequest req) {
        if (req.status() == SubmissionStatus.PENDING) {
            throw new BadRequestException("Review status cannot be reset to PENDING");
        }
        User reviewer = securityUtils.getCurrentUser();
        PublicNeedSubmission submission = findOrThrow(submissionId);

        if (submission.getStatus() == SubmissionStatus.APPROVED) {
            throw new ConflictException("Submission has already been approved and converted to an aid need");
        }
        if (submission.getStatus() == SubmissionStatus.REJECTED
                || submission.getStatus() == SubmissionStatus.DUPLICATE) {
            throw new ConflictException(
                    "Submission in terminal status " + submission.getStatus() + " cannot be reviewed again");
        }

        if (req.status() == SubmissionStatus.DUPLICATE) {
            if (req.duplicateOfSubmissionId() == null) {
                throw new BadRequestException("duplicateOfSubmissionId is required when marking a submission as DUPLICATE");
            }
            if (req.duplicateOfSubmissionId().equals(submissionId)) {
                throw new BadRequestException("A submission cannot be marked as a duplicate of itself");
            }
            PublicNeedSubmission original = findOrThrow(req.duplicateOfSubmissionId());
            submission.setDuplicateOfSubmission(original);
        }

        submission.setStatus(req.status());
        submission.setReviewedBy(reviewer);
        submission.setReviewedAt(LocalDateTime.now());
        submission.setReviewRemarks(req.reviewRemarks());
        PublicNeedSubmission saved = submissionRepository.save(submission);

        if (req.status() == SubmissionStatus.APPROVED) {
            if (aidNeedRepository.existsBySourceSubmission_SubmissionId(submissionId)) {
                throw new ConflictException("An aid need already exists for this submission");
            }
            AidNeed need = new AidNeed();
            need.setCreatedBy(reviewer);
            need.setVerifiedBy(reviewer);
            need.setCategory(saved.getCategory());
            need.setQuantity(saved.getQuantity());
            need.setUnit(saved.getUnit());
            need.setUrgency(saved.getUrgency() != null ? saved.getUrgency() : NeedUrgency.MEDIUM);
            need.setArea(saved.getArea());
            need.setStatus(AidNeedStatus.VERIFIED);
            need.setSourceSubmission(saved);
            AidNeed createdNeed = aidNeedRepository.save(need);

            auditTrailService.record(reviewer, "AID_NEED", createdNeed.getNeedId(), "NEED_CREATED_FROM_SUBMISSION",
                    "Created verified aid need from public submission ID " + saved.getSubmissionId());
        }

        auditTrailService.record(reviewer, "PUBLIC_NEED_SUBMISSION", saved.getSubmissionId(),
                "SUBMISSION_" + req.status().name(),
                "Reviewed public need submission with status " + req.status());
        return PublicNeedSubmissionResponse.from(saved);
    }

    /**
     * Privacy-safe aggregated public summary: zero PII, grouped by approximate area/category/unit/status.
     */
    @Transactional(readOnly = true)
    public PublicNeedSummaryResponse getPublicSummary(String area, String category) {
        List<AidNeed> allNeeds = aidNeedRepository.findAll();
        long totalOpen = 0;
        long totalFulfilled = 0;
        Map<String, long[]> grouped = new LinkedHashMap<>();
        Map<String, String[]> keys = new LinkedHashMap<>();

        for (AidNeed n : allNeeds) {
            if (n.getStatus() == AidNeedStatus.CANCELLED) {
                continue;
            }
            if (area != null && !area.isBlank()
                    && !n.getArea().toLowerCase().contains(area.trim().toLowerCase())) {
                continue;
            }
            if (category != null && !category.isBlank()
                    && !n.getCategory().toLowerCase().contains(category.trim().toLowerCase())) {
                continue;
            }
            if (n.getStatus() == AidNeedStatus.PENDING || n.getStatus() == AidNeedStatus.VERIFIED) {
                totalOpen++;
            } else if (n.getStatus() == AidNeedStatus.FULFILLED) {
                totalFulfilled++;
            }
            String key = (n.getArea() + "|" + n.getCategory() + "|" + n.getUnit() + "|" + n.getStatus().name())
                    .toLowerCase();
            keys.putIfAbsent(key, new String[]{n.getArea(), n.getCategory(), n.getUnit(), n.getStatus().name()});
            long[] stats = grouped.computeIfAbsent(key, k -> new long[]{0L, 0L});
            stats[0] += 1;
            stats[1] += n.getQuantity();
        }

        List<PublicNeedSummaryResponse.AreaCategorySummary> breakdown = new ArrayList<>();
        for (Map.Entry<String, long[]> entry : grouped.entrySet()) {
            String[] meta = keys.get(entry.getKey());
            long[] stats = entry.getValue();
            breakdown.add(new PublicNeedSummaryResponse.AreaCategorySummary(
                    meta[0], meta[1], meta[2], meta[3], stats[0], stats[1]));
        }

        return new PublicNeedSummaryResponse(
                SafetyNoticeResponse.defaultNotice(), totalOpen, totalFulfilled, breakdown);
    }

    private PublicNeedSubmission findOrThrow(Long submissionId) {
        return submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Public need submission not found with ID: " + submissionId));
    }
}
