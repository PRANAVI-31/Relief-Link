package com.relieflink.backend.service.workflow;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.dispatch.DeliveryConfirmRequest;
import com.relieflink.backend.dto.dispatch.DispatchCreateRequest;
import com.relieflink.backend.dto.dispatch.DispatchResponse;
import com.relieflink.backend.dto.dispatch.DispatchStatusUpdateRequest;
import com.relieflink.backend.dto.proof.DeliveryProofResponse;
import com.relieflink.backend.entity.Allocation;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.entity.DeliveryProof;
import com.relieflink.backend.entity.DeliveryProofStatus;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.DispatchTask;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.entity.VolunteerAvailabilityStatus;
import com.relieflink.backend.entity.VolunteerProfile;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.exception.UnprocessableEntityException;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.DeliveryProofRepository;
import com.relieflink.backend.repository.DispatchTaskRepository;
import com.relieflink.backend.repository.VolunteerProfileRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class DispatchWorkflowService {

    private final DispatchTaskRepository dispatchRepository;
    private final AllocationRepository allocationRepository;
    private final VolunteerProfileRepository volunteerRepository;
    private final DeliveryProofRepository proofRepository;
    private final DeliveryProofWorkflowService proofWorkflowService;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;
    private final long overdueHours;

    public DispatchWorkflowService(
            DispatchTaskRepository dispatchRepository,
            AllocationRepository allocationRepository,
            VolunteerProfileRepository volunteerRepository,
            DeliveryProofRepository proofRepository,
            DeliveryProofWorkflowService proofWorkflowService,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService,
            @Value("${relieflink.dispatch.overdue-hours:24}") long overdueHours) {
        this.dispatchRepository = dispatchRepository;
        this.allocationRepository = allocationRepository;
        this.volunteerRepository = volunteerRepository;
        this.proofRepository = proofRepository;
        this.proofWorkflowService = proofWorkflowService;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
        this.overdueHours = overdueHours;
    }

    @Transactional
    public DispatchResponse createDispatch(DispatchCreateRequest req) {
        User coordinator = securityUtils.getCurrentUser();
        Allocation allocation = allocationRepository.findByIdForUpdate(req.allocationId())
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found with ID: " + req.allocationId()));

        if (allocation.getStatus() == AllocationStatus.cancelled
                || allocation.getStatus() == AllocationStatus.completed) {
            throw new ConflictException(
                    "Cannot create dispatch task for allocation in status " + allocation.getStatus());
        }

        VolunteerProfile volunteer = volunteerRepository.findByUser_UserId(req.volunteerUserId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Volunteer profile not found for user ID: " + req.volunteerUserId()));

        if (volunteer.getAvailabilityStatus() != VolunteerAvailabilityStatus.AVAILABLE) {
            throw new UnprocessableEntityException(
                    "Selected volunteer is currently UNAVAILABLE for dispatch assignment");
        }

        long alreadyAssigned = dispatchRepository.sumActiveAssignedQuantityByAllocationId(
                allocation.getAllocationId(), DispatchStatus.declined, DispatchStatus.cancelled);
        long remainingToDispatch = allocation.getAllocatedQuantity() - alreadyAssigned;
        if (req.assignedQuantity() > remainingToDispatch) {
            throw new ConflictException(
                    "Assigned quantity (" + req.assignedQuantity()
                            + ") exceeds remaining un-dispatched allocation quantity ("
                            + Math.max(0L, remainingToDispatch) + ")");
        }

        DispatchTask task = new DispatchTask();
        task.setAllocation(allocation);
        task.setVolunteer(volunteer);
        task.setAssignedQuantity(req.assignedQuantity());
        task.setPlannedAt(req.plannedAt() != null ? req.plannedAt() : LocalDateTime.now().plusHours(overdueHours));
        task.setDeliveryNotes(req.deliveryNotes());
        task.setStatus(DispatchStatus.pending);

        DispatchTask saved = dispatchRepository.save(task);
        auditTrailService.record(coordinator, "DISPATCH_TASK", saved.getDispatchId(), "DISPATCH_CREATED",
                "Assigned " + saved.getAssignedQuantity() + " units from allocation #"
                        + allocation.getAllocationId() + " to volunteer user #" + req.volunteerUserId());
        return DispatchResponse.from(saved, overdueCutoff());
    }

    @Transactional
    public DispatchResponse updateStatus(Long dispatchId, DispatchStatusUpdateRequest req) {
        User actor = securityUtils.getCurrentUser();
        DispatchTask task = dispatchRepository.findByIdForUpdate(dispatchId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found with ID: " + dispatchId));

        boolean isCoordinator = securityUtils.hasRole(Role.COORDINATOR);
        boolean isAssignedVolunteer = task.getVolunteer() != null
                && task.getVolunteer().getUser() != null
                && task.getVolunteer().getUser().getUserId().equals(actor.getUserId());

        if (!isCoordinator && !isAssignedVolunteer) {
            throw new ForbiddenException("You are not authorized to update this dispatch task");
        }

        DispatchStatus current = task.getStatus();
        DispatchStatus next = req.status();
        if (!isValidTransition(current, next, isCoordinator)) {
            throw new ConflictException(
                    "Unsupported dispatch status transition from " + current + " to " + next);
        }

        LocalDateTime now = LocalDateTime.now();
        task.setStatus(next);
        switch (next) {
            case accepted -> task.setAcceptedAt(now);
            case declined -> task.setDeclinedAt(now);
            case picked_up -> task.setPickedUpAt(now);
            case delivered -> task.setDeliveredAt(now);
            default -> { /* cancelled */ }
        }
        if (req.deliveryNotes() != null && !req.deliveryNotes().isBlank()) {
            task.setDeliveryNotes(req.deliveryNotes());
        }

        DispatchTask saved = dispatchRepository.save(task);
        auditTrailService.record(actor, "DISPATCH_TASK", saved.getDispatchId(), "DISPATCH_STATUS_CHANGED",
                "Dispatch status changed from " + current + " to " + next);
        return DispatchResponse.from(saved, overdueCutoff());
    }

    @Transactional
    public DeliveryProofResponse confirmDelivery(Long dispatchId, DeliveryConfirmRequest req) {
        String proofUrl = req.proofUrl().trim();
        validateProofUrl(proofUrl);

        User actor = securityUtils.getCurrentUser();
        DispatchTask task = dispatchRepository.findByIdForUpdate(dispatchId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found with ID: " + dispatchId));

        boolean isCoordinator = securityUtils.hasRole(Role.COORDINATOR);
        boolean isAssignedVolunteer = task.getVolunteer() != null
                && task.getVolunteer().getUser() != null
                && task.getVolunteer().getUser().getUserId().equals(actor.getUserId());

        if (!isCoordinator && !isAssignedVolunteer) {
            throw new ForbiddenException("You are not authorized to confirm delivery for this dispatch task");
        }

        if (task.getStatus() != DispatchStatus.picked_up && task.getStatus() != DispatchStatus.delivered) {
            throw new UnprocessableEntityException(
                    "Delivery can only be confirmed after pickup (current status: " + task.getStatus() + ")");
        }
        if (proofRepository.existsByDispatch_DispatchIdAndVerificationStatus(
                dispatchId, DeliveryProofStatus.verified)) {
            throw new ConflictException("Delivery proof for this dispatch task is already verified");
        }

        if (task.getStatus() == DispatchStatus.picked_up) {
            task.setStatus(DispatchStatus.delivered);
            task.setDeliveredAt(LocalDateTime.now());
            if (req.notes() != null && !req.notes().isBlank()) {
                task.setDeliveryNotes(req.notes());
            }
            dispatchRepository.save(task);
        }

        DeliveryProof proof = new DeliveryProof();
        proof.setDispatch(task);
        proof.setProofUrl(proofUrl);

        if (isCoordinator) {
            proof.setVerificationStatus(DeliveryProofStatus.verified);
            proof.setReviewedBy(actor);
            proof.setReviewedAt(LocalDateTime.now());
            proof.setReviewerNotes(req.notes());
            DeliveryProof saved = proofRepository.save(proof);
            auditTrailService.record(actor, "DELIVERY_PROOF", saved.getProofId(), "DELIVERY_CONFIRMED_AND_VERIFIED",
                    "Delivery confirmed and verified for dispatch #" + dispatchId);
            proofWorkflowService.evaluateFulfilmentAfterVerification(task, actor);
            return DeliveryProofResponse.from(saved);
        } else {
            proof.setVerificationStatus(DeliveryProofStatus.pending);
            proof.setReviewerNotes(req.notes());
            DeliveryProof saved = proofRepository.save(proof);
            auditTrailService.record(actor, "DELIVERY_PROOF", saved.getProofId(), "DELIVERY_PROOF_SUBMITTED",
                    "Delivery proof submitted for dispatch #" + dispatchId + " awaiting coordinator verification");
            return DeliveryProofResponse.from(saved);
        }
    }

    @Transactional(readOnly = true)
    public DispatchResponse getById(Long dispatchId) {
        User actor = securityUtils.getCurrentUser();
        DispatchTask task = dispatchRepository.findById(dispatchId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispatch task not found with ID: " + dispatchId));
        boolean isCoordOrAdmin = securityUtils.hasAnyRole(Role.ADMIN, Role.COORDINATOR);
        boolean isAssigned = task.getVolunteer() != null
                && task.getVolunteer().getUser() != null
                && task.getVolunteer().getUser().getUserId().equals(actor.getUserId());
        if (!isCoordOrAdmin && !isAssigned) {
            throw new ForbiddenException("You do not have permission to view this dispatch task");
        }
        return DispatchResponse.from(task, overdueCutoff());
    }

    @Transactional(readOnly = true)
    public PageResponse<DispatchResponse> listDispatches(
            DispatchStatus status, Long volunteerUserId, Long allocationId, Boolean overdue, Pageable pageable) {

        User actor = securityUtils.getCurrentUser();
        boolean isVolunteerOnly = actor.getRole() == Role.VOLUNTEER;
        Long scopedVolunteerId = isVolunteerOnly ? actor.getUserId() : volunteerUserId;
        LocalDateTime cutoff = overdueCutoff();

        Specification<DispatchTask> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (scopedVolunteerId != null) {
                predicates.add(cb.equal(root.get("volunteer").get("user").get("userId"), scopedVolunteerId));
            }
            if (allocationId != null) {
                predicates.add(cb.equal(root.get("allocation").get("allocationId"), allocationId));
            }
            if (Boolean.TRUE.equals(overdue)) {
                predicates.add(root.get("status").in(
                        DispatchStatus.pending, DispatchStatus.accepted, DispatchStatus.picked_up));
                predicates.add(cb.isNotNull(root.get("plannedAt")));
                predicates.add(cb.lessThan(root.get("plannedAt"), cutoff));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<DispatchTask> page = dispatchRepository.findAll(spec, pageable);
        return PageResponse.from(page, t -> DispatchResponse.from(t, cutoff));
    }

    private boolean isValidTransition(DispatchStatus current, DispatchStatus next, boolean isCoordOrAdmin) {
        if (next == DispatchStatus.cancelled) {
            return isCoordOrAdmin
                    && (current == DispatchStatus.pending
                    || current == DispatchStatus.accepted
                    || current == DispatchStatus.picked_up);
        }
        return switch (current) {
            case pending -> next == DispatchStatus.accepted || next == DispatchStatus.declined;
            case accepted -> next == DispatchStatus.picked_up;
            case picked_up -> next == DispatchStatus.delivered;
            default -> false;
        };
    }

    private LocalDateTime overdueCutoff() {
        return LocalDateTime.now();
    }

    private void validateProofUrl(String proofUrl) {
        String lower = proofUrl.toLowerCase();
        if (lower.contains(":") && !(lower.startsWith("http://") || lower.startsWith("https://"))) {
            throw new BadRequestException("Proof URL must use http/https scheme or be a plain reference identifier");
        }
    }
}
