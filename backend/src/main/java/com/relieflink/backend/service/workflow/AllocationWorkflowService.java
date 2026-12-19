package com.relieflink.backend.service.workflow;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.relieflink.backend.dto.allocation.AllocationCreateRequest;
import com.relieflink.backend.dto.allocation.AllocationResponse;
import com.relieflink.backend.dto.allocation.AllocationStatusUpdateRequest;
import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.Allocation;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.OfferStatus;
import com.relieflink.backend.entity.PartnerVerificationStatus;
import com.relieflink.backend.entity.ResourceOffer;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.exception.UnprocessableEntityException;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.DispatchTaskRepository;
import com.relieflink.backend.repository.ResourceOfferRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class AllocationWorkflowService {

    private final AllocationRepository allocationRepository;
    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository offerRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;

    public AllocationWorkflowService(
            AllocationRepository allocationRepository,
            AidNeedRepository aidNeedRepository,
            ResourceOfferRepository offerRepository,
            DispatchTaskRepository dispatchTaskRepository,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService) {
        this.allocationRepository = allocationRepository;
        this.aidNeedRepository = aidNeedRepository;
        this.offerRepository = offerRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
    }

    /**
     * Transactional allocation with pessimistic write locks (consistent order: Offer -> Need)
     * so concurrent coordinators cannot over-allocate an offer's available balance or exceed a need.
     */
    @Transactional
    public AllocationResponse createAllocation(Long needId, AllocationCreateRequest req) {
        User coordinator = securityUtils.getCurrentUser();
        if (needId == null) {
            throw new UnprocessableEntityException("Need ID is required for allocation");
        }

        // Consistent lock order to prevent deadlocks: lock offer first, then need.
        ResourceOffer offer = offerRepository.findByIdForUpdate(req.offerId())
                .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found with ID: " + req.offerId()));
        AidNeed need = aidNeedRepository.findByIdForUpdate(needId)
                .orElseThrow(() -> new ResourceNotFoundException("Aid need not found with ID: " + needId));

        if (need.getStatus() != AidNeedStatus.VERIFIED) {
            throw new ConflictException(
                    "Allocations can only be created for VERIFIED needs (current status: " + need.getStatus() + ")");
        }
        if (offer.getStatus() != OfferStatus.ACTIVE) {
            throw new UnprocessableEntityException(
                    "Cannot allocate from an offer with status " + offer.getStatus());
        }
        if (offer.getAvailabilityEnd() != null && offer.getAvailabilityEnd().isBefore(LocalDate.now())) {
            throw new UnprocessableEntityException("Cannot allocate from an expired resource offer");
        }
        if (offer.getPartner() == null
                || offer.getPartner().getVerificationStatus() != PartnerVerificationStatus.VERIFIED) {
            throw new UnprocessableEntityException("Cannot allocate from an unverified partner's offer");
        }
        if (!offer.getCategory().trim().equalsIgnoreCase(need.getCategory().trim())) {
            throw new UnprocessableEntityException(
                    "Offer category (" + offer.getCategory() + ") does not match need category (" + need.getCategory() + ")");
        }
        if (!offer.getUnit().trim().equalsIgnoreCase(need.getUnit().trim())) {
            throw new UnprocessableEntityException(
                    "Offer unit (" + offer.getUnit() + ") does not match need unit (" + need.getUnit() + ")");
        }

        long offerAllocated = allocationRepository.sumActiveAllocatedQuantityByOfferId(
                offer.getOfferId(), AllocationStatus.cancelled);
        long offerRemaining = offer.getAvailableQuantity() - offerAllocated;
        if (req.allocatedQuantity() > offerRemaining) {
            throw new ConflictException(
                    "Insufficient offer balance: requested " + req.allocatedQuantity()
                            + ", remaining " + Math.max(0L, offerRemaining) + " " + offer.getUnit());
        }

        long needAllocated = allocationRepository.sumActiveAllocatedQuantityByNeedId(
                need.getNeedId(), AllocationStatus.cancelled);
        long needRemaining = need.getQuantity() - needAllocated;
        if (req.allocatedQuantity() > needRemaining) {
            throw new ConflictException(
                    "Allocation exceeds remaining need quantity: requested " + req.allocatedQuantity()
                            + ", remaining " + Math.max(0L, needRemaining) + " " + need.getUnit());
        }

        Allocation allocation = new Allocation();
        allocation.setNeed(need);
        allocation.setOffer(offer);
        allocation.setCreatedBy(coordinator);
        allocation.setAllocatedQuantity(req.allocatedQuantity());
        allocation.setStatus(AllocationStatus.allocated);

        Allocation saved = allocationRepository.save(allocation);
        auditTrailService.record(coordinator, "ALLOCATION", saved.getAllocationId(), "ALLOCATION_CREATED",
                "Allocated " + saved.getAllocatedQuantity() + " " + need.getUnit()
                        + " from offer #" + offer.getOfferId() + " to need #" + need.getNeedId());
        return toResponse(saved);
    }

    @Transactional
    public AllocationResponse updateStatus(Long allocationId, AllocationStatusUpdateRequest req) {
        User actor = securityUtils.getCurrentUser();
        Allocation allocation = allocationRepository.findByIdForUpdate(allocationId)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found with ID: " + allocationId));

        AllocationStatus current = allocation.getStatus();
        AllocationStatus next = req.status();
        if (current == next) {
            return toResponse(allocation);
        }

        if (current == AllocationStatus.completed || current == AllocationStatus.cancelled) {
            throw new ConflictException("Allocation in terminal status " + current + " cannot be changed");
        }
        if (next == AllocationStatus.completed) {
            throw new UnprocessableEntityException(
                    "Allocations are marked completed automatically only after delivery proof verification");
        }
        if (next == AllocationStatus.cancelled) {
            long activeDispatches = dispatchTaskRepository.sumActiveAssignedQuantityByAllocationId(
                    allocationId, DispatchStatus.declined, DispatchStatus.cancelled);
            if (activeDispatches > 0) {
                throw new ConflictException(
                        "Cannot cancel allocation with active dispatch tasks; cancel dispatches first");
            }
        }

        allocation.setStatus(next);
        Allocation saved = allocationRepository.save(allocation);
        auditTrailService.record(actor, "ALLOCATION", saved.getAllocationId(), "ALLOCATION_STATUS_CHANGED",
                "Allocation status changed from " + current + " to " + next);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public AllocationResponse getById(Long allocationId) {
        Allocation allocation = allocationRepository.findById(allocationId)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation not found with ID: " + allocationId));
        return toResponse(allocation);
    }

    @Transactional(readOnly = true)
    public List<AllocationResponse> listByNeed(Long needId) {
        if (!aidNeedRepository.existsById(needId)) {
            throw new ResourceNotFoundException("Aid need not found with ID: " + needId);
        }
        return allocationRepository.findByNeed_NeedId(needId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<AllocationResponse> listAllocations(
            AllocationStatus status, Long needId, Long offerId, Pageable pageable) {

        Specification<Allocation> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (needId != null) {
                predicates.add(cb.equal(root.get("need").get("needId"), needId));
            }
            if (offerId != null) {
                predicates.add(cb.equal(root.get("offer").get("offerId"), offerId));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<Allocation> page = allocationRepository.findAll(spec, pageable);
        return PageResponse.from(page, this::toResponse);
    }

    public AllocationResponse toResponse(Allocation allocation) {
        long dispatched = dispatchTaskRepository.sumActiveAssignedQuantityByAllocationId(
                allocation.getAllocationId(), DispatchStatus.declined, DispatchStatus.cancelled);
        return AllocationResponse.from(allocation, dispatched);
    }
}
