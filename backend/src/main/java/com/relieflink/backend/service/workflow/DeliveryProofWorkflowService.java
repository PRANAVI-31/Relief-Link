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
import com.relieflink.backend.dto.proof.DeliveryProofResponse;
import com.relieflink.backend.dto.proof.DeliveryProofReviewRequest;
import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.Allocation;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.entity.DeliveryProof;
import com.relieflink.backend.entity.DeliveryProofStatus;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.DispatchTask;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.DeliveryProofRepository;
import com.relieflink.backend.repository.DispatchTaskRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class DeliveryProofWorkflowService {

    private final DeliveryProofRepository proofRepository;
    private final DispatchTaskRepository dispatchRepository;
    private final AllocationRepository allocationRepository;
    private final AidNeedRepository aidNeedRepository;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;

    public DeliveryProofWorkflowService(
            DeliveryProofRepository proofRepository,
            DispatchTaskRepository dispatchRepository,
            AllocationRepository allocationRepository,
            AidNeedRepository aidNeedRepository,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService) {
        this.proofRepository = proofRepository;
        this.dispatchRepository = dispatchRepository;
        this.allocationRepository = allocationRepository;
        this.aidNeedRepository = aidNeedRepository;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
    }

    @Transactional
    public DeliveryProofResponse reviewProof(Long proofId, DeliveryProofReviewRequest req) {
        if (req.verificationStatus() == DeliveryProofStatus.pending) {
            throw new BadRequestException("Verification status must be verified or rejected");
        }
        if (req.verificationStatus() == DeliveryProofStatus.rejected
                && (req.reviewerNotes() == null || req.reviewerNotes().isBlank())) {
            throw new BadRequestException("Reviewer notes are required when rejecting delivery proof");
        }

        User reviewer = securityUtils.getCurrentUser();
        DeliveryProof proof = proofRepository.findById(proofId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery proof not found with ID: " + proofId));

        if (proof.getVerificationStatus() != DeliveryProofStatus.pending) {
            throw new ConflictException(
                    "Delivery proof has already been reviewed (status: " + proof.getVerificationStatus() + ")");
        }

        proof.setVerificationStatus(req.verificationStatus());
        proof.setReviewedBy(reviewer);
        proof.setReviewedAt(LocalDateTime.now());
        proof.setReviewerNotes(req.reviewerNotes());
        DeliveryProof saved = proofRepository.save(proof);

        auditTrailService.record(reviewer, "DELIVERY_PROOF", saved.getProofId(),
                "DELIVERY_PROOF_" + saved.getVerificationStatus().name().toUpperCase(),
                "Reviewed delivery proof for dispatch #" + saved.getDispatch().getDispatchId());

        if (saved.getVerificationStatus() == DeliveryProofStatus.verified) {
            evaluateFulfilmentAfterVerification(saved.getDispatch(), reviewer);
        }

        return DeliveryProofResponse.from(saved);
    }

    /**
     * Mandatory rule: A need is marked FULFILLED only when delivery is acknowledged/verified
     * by an authorized coordinator/admin and total verified delivered qty meets the need qty.
     */
    @Transactional
    public void evaluateFulfilmentAfterVerification(DispatchTask task, User reviewer) {
        Allocation allocation = (Allocation) Hibernate.unproxy(
                allocationRepository.findByIdForUpdate(task.getAllocation().getAllocationId())
                        .orElseThrow());
        AidNeed need = (AidNeed) Hibernate.unproxy(
                aidNeedRepository.findByIdForUpdate(allocation.getNeed().getNeedId())
                        .orElseThrow());

        long verifiedForAllocation = dispatchRepository.sumVerifiedDeliveredQuantityByAllocationId(
                allocation.getAllocationId(), DispatchStatus.delivered, DeliveryProofStatus.verified);
        if (allocation.getStatus() != AllocationStatus.completed
                && allocation.getStatus() != AllocationStatus.cancelled
                && verifiedForAllocation >= allocation.getAllocatedQuantity()) {
            allocation.setStatus(AllocationStatus.completed);
            allocationRepository.save(allocation);
            auditTrailService.record(reviewer, "ALLOCATION", allocation.getAllocationId(),
                    "ALLOCATION_COMPLETED",
                    "Allocation completed after verified delivery of " + verifiedForAllocation + " units");
        }

        long verifiedForNeed = dispatchRepository.sumVerifiedDeliveredQuantityByNeedId(
                need.getNeedId(), DispatchStatus.delivered, DeliveryProofStatus.verified);
        if (need.getStatus() != AidNeedStatus.FULFILLED
                && need.getStatus() != AidNeedStatus.CANCELLED
                && verifiedForNeed >= need.getQuantity()) {
            need.setStatus(AidNeedStatus.FULFILLED);
            if (need.getVerifiedBy() == null) {
                need.setVerifiedBy(reviewer);
            }
            aidNeedRepository.save(need);
            auditTrailService.record(reviewer, "AID_NEED", need.getNeedId(),
                    "NEED_FULFILLED",
                    "Need fulfilled after verified delivery of " + verifiedForNeed + " " + need.getUnit());
        }
    }

    @Transactional(readOnly = true)
    public DeliveryProofResponse getById(Long proofId) {
        DeliveryProof proof = proofRepository.findById(proofId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery proof not found with ID: " + proofId));
        return DeliveryProofResponse.from(proof);
    }

    @Transactional(readOnly = true)
    public PageResponse<DeliveryProofResponse> listProofs(
            DeliveryProofStatus status, Long dispatchId, Pageable pageable) {
        Specification<DeliveryProof> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(cb.equal(root.get("verificationStatus"), status));
            }
            if (dispatchId != null) {
                predicates.add(cb.equal(root.get("dispatch").get("dispatchId"), dispatchId));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<DeliveryProof> page = proofRepository.findAll(spec, pageable);
        return PageResponse.from(page, DeliveryProofResponse::from);
    }
}
