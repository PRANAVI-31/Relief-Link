package com.relieflink.backend.service.workflow;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.need.AidNeedCreateRequest;
import com.relieflink.backend.dto.need.AidNeedResponse;
import com.relieflink.backend.dto.need.AidNeedUpdateRequest;
import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.entity.DeliveryProofStatus;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.NeedUrgency;
import com.relieflink.backend.entity.OfferStatus;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.ResourceOffer;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.DispatchTaskRepository;
import com.relieflink.backend.repository.PartnerOrganizationRepository;
import com.relieflink.backend.repository.ResourceOfferRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class AidNeedWorkflowService {

    private final AidNeedRepository aidNeedRepository;
    private final AllocationRepository allocationRepository;
    private final DispatchTaskRepository dispatchTaskRepository;
    private final ResourceOfferRepository resourceOfferRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;

    public AidNeedWorkflowService(
            AidNeedRepository aidNeedRepository,
            AllocationRepository allocationRepository,
            DispatchTaskRepository dispatchTaskRepository,
            ResourceOfferRepository resourceOfferRepository,
            PartnerOrganizationRepository partnerRepository,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService) {
        this.aidNeedRepository = aidNeedRepository;
        this.allocationRepository = allocationRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
        this.resourceOfferRepository = resourceOfferRepository;
        this.partnerRepository = partnerRepository;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
    }

    @Transactional
    public AidNeedResponse createNeed(AidNeedCreateRequest req) {
        User creator = securityUtils.getCurrentUser();
        AidNeed need = new AidNeed();
        need.setCreatedBy(creator);
        need.setCategory(req.category().trim());
        need.setQuantity(req.quantity());
        need.setUnit(req.unit().trim());
        need.setUrgency(req.urgency() != null ? req.urgency() : NeedUrgency.MEDIUM);
        need.setArea(req.area().trim());
        need.setStatus(AidNeedStatus.PENDING);

        AidNeed saved = aidNeedRepository.save(need);
        auditTrailService.record(creator, "AID_NEED", saved.getNeedId(), "NEED_CREATED",
                "Created need: " + saved.getQuantity() + " " + saved.getUnit() + " of " + saved.getCategory()
                        + " in " + saved.getArea());
        return toResponse(saved);
    }

    @Transactional
    public AidNeedResponse updateNeed(Long needId, AidNeedUpdateRequest req) {
        User actor = securityUtils.getCurrentUser();
        AidNeed need = aidNeedRepository.findByIdForUpdate(needId)
                .orElseThrow(() -> new ResourceNotFoundException("Aid need not found with ID: " + needId));

        if (need.getStatus() == AidNeedStatus.FULFILLED || need.getStatus() == AidNeedStatus.CANCELLED) {
            throw new ConflictException("Cannot update a need in status " + need.getStatus());
        }
        long allocated = allocationRepository.sumActiveAllocatedQuantityByNeedId(needId, AllocationStatus.cancelled);
        if (req.quantity() < allocated) {
            throw new ConflictException(
                    "Need quantity (" + req.quantity() + ") cannot be less than already allocated quantity (" + allocated + ")");
        }

        need.setCategory(req.category().trim());
        need.setQuantity(req.quantity());
        need.setUnit(req.unit().trim());
        need.setUrgency(req.urgency());
        need.setArea(req.area().trim());

        AidNeed saved = aidNeedRepository.save(need);
        auditTrailService.record(actor, "AID_NEED", saved.getNeedId(), "NEED_UPDATED",
                "Updated aid need ID " + saved.getNeedId());
        return toResponse(saved);
    }

    @Transactional
    public AidNeedResponse verifyNeed(Long needId) {
        User verifier = securityUtils.getCurrentUser();
        AidNeed need = aidNeedRepository.findByIdForUpdate(needId)
                .orElseThrow(() -> new ResourceNotFoundException("Aid need not found with ID: " + needId));

        if (need.getStatus() != AidNeedStatus.PENDING) {
            throw new ConflictException("Only PENDING needs can be verified (current status: " + need.getStatus() + ")");
        }
        need.setStatus(AidNeedStatus.VERIFIED);
        need.setVerifiedBy(verifier);
        AidNeed saved = aidNeedRepository.save(need);

        auditTrailService.record(verifier, "AID_NEED", saved.getNeedId(), "NEED_VERIFIED",
                "Verified aid need ID " + saved.getNeedId());
        return toResponse(saved);
    }

    @Transactional
    public AidNeedResponse cancelNeed(Long needId) {
        User actor = securityUtils.getCurrentUser();
        AidNeed need = aidNeedRepository.findByIdForUpdate(needId)
                .orElseThrow(() -> new ResourceNotFoundException("Aid need not found with ID: " + needId));

        if (need.getStatus() == AidNeedStatus.FULFILLED) {
            throw new ConflictException("A fulfilled need cannot be cancelled");
        }
        if (need.getStatus() == AidNeedStatus.CANCELLED) {
            throw new ConflictException("Need is already cancelled");
        }
        long activeAllocated = allocationRepository.sumActiveAllocatedQuantityByNeedId(needId, AllocationStatus.cancelled);
        if (activeAllocated > 0) {
            throw new ConflictException("Cannot cancel a need that has active allocations; cancel allocations first");
        }
        need.setStatus(AidNeedStatus.CANCELLED);
        AidNeed saved = aidNeedRepository.save(need);

        auditTrailService.record(actor, "AID_NEED", saved.getNeedId(), "NEED_CANCELLED",
                "Cancelled aid need ID " + saved.getNeedId());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public AidNeedResponse getById(Long needId) {
        AidNeed need = aidNeedRepository.findById(needId)
                .orElseThrow(() -> new ResourceNotFoundException("Aid need not found with ID: " + needId));
        if (securityUtils.hasRole(Role.PARTNER) && need.getStatus() != AidNeedStatus.VERIFIED) {
            throw new ForbiddenException("Partners can only view verified coordinator resource requests");
        }
        return toResponse(need);
    }

    @Transactional(readOnly = true)
    public PageResponse<AidNeedResponse> listNeeds(
            String statusParam, String area, String category, NeedUrgency urgency, String q, Pageable pageable) {

        boolean isPartner = securityUtils.hasRole(Role.PARTNER);

        Specification<AidNeed> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (isPartner) {
                // Partners strictly see only coordinator-verified requests (never raw PENDING/CANCELLED).
                predicates.add(cb.equal(root.get("status"), AidNeedStatus.VERIFIED));
            } else if (statusParam != null && !statusParam.isBlank()) {
                String normalized = statusParam.trim().toUpperCase();
                if ("OPEN".equals(normalized)) {
                    predicates.add(root.get("status").in(AidNeedStatus.PENDING, AidNeedStatus.VERIFIED));
                } else {
                    try {
                        AidNeedStatus status = AidNeedStatus.valueOf(normalized);
                        predicates.add(cb.equal(root.get("status"), status));
                    } catch (IllegalArgumentException e) {
                        throw new BadRequestException(
                                "Invalid status filter: " + statusParam + " (allowed: OPEN, PENDING, VERIFIED, FULFILLED, CANCELLED)");
                    }
                }
            }
            if (area != null && !area.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("area")), "%" + area.trim().toLowerCase() + "%"));
            }
            if (category != null && !category.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("category")), "%" + category.trim().toLowerCase() + "%"));
            }
            if (urgency != null) {
                predicates.add(cb.equal(root.get("urgency"), urgency));
            }
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("category")), pattern),
                        cb.like(cb.lower(root.get("area")), pattern)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<AidNeed> page = aidNeedRepository.findAll(spec, pageable);
        List<ResourceOffer> activeOffers = resourceOfferRepository.findByStatus(OfferStatus.ACTIVE);
        Long myPartnerId = null;
        if (isPartner) {
            myPartnerId = partnerRepository.findByOwner_UserId(securityUtils.getCurrentUserId())
                    .map(PartnerOrganization::getPartnerId)
                    .orElse(null);
        }
        Long effectivePartnerId = myPartnerId;
        return PageResponse.from(page, n -> toResponse(n, activeOffers, effectivePartnerId));
    }

    public AidNeedResponse toResponse(AidNeed need) {
        List<ResourceOffer> activeOffers = resourceOfferRepository.findByStatus(OfferStatus.ACTIVE);
        Long myPartnerId = null;
        if (securityUtils.hasRole(Role.PARTNER)) {
            myPartnerId = partnerRepository.findByOwner_UserId(securityUtils.getCurrentUserId())
                    .map(PartnerOrganization::getPartnerId)
                    .orElse(null);
        }
        return toResponse(need, activeOffers, myPartnerId);
    }

    private AidNeedResponse toResponse(AidNeed need, List<ResourceOffer> activeOffers, Long myPartnerId) {
        long allocated = allocationRepository.sumActiveAllocatedQuantityByNeedId(
                need.getNeedId(), AllocationStatus.cancelled);
        long delivered = dispatchTaskRepository.sumVerifiedDeliveredQuantityByNeedId(
                need.getNeedId(), DispatchStatus.delivered, DeliveryProofStatus.verified);

        String tag = ResourceOfferWorkflowService.requestTag(need.getNeedId());
        long offerCount = 0L;
        long offeredQty = 0L;
        boolean myOfferSubmitted = false;
        long myOfferQty = 0L;

        for (ResourceOffer o : activeOffers) {
            if (o.getDescription() != null && o.getDescription().contains(tag)) {
                offerCount++;
                long qty = o.getAvailableQuantity() != null ? o.getAvailableQuantity() : 0L;
                offeredQty += qty;
                if (myPartnerId != null && o.getPartner() != null
                        && myPartnerId.equals(o.getPartner().getPartnerId())) {
                    myOfferSubmitted = true;
                    myOfferQty += qty;
                }
            }
        }

        return AidNeedResponse.from(need, allocated, delivered, myOfferSubmitted, myOfferQty, offerCount, offeredQty);
    }
}
