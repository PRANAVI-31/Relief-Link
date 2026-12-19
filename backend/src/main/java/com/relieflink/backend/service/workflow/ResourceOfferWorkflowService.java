package com.relieflink.backend.service.workflow;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.offer.ResourceOfferCreateRequest;
import com.relieflink.backend.dto.offer.ResourceOfferResponse;
import com.relieflink.backend.dto.offer.ResourceOfferStatusRequest;
import com.relieflink.backend.dto.offer.ResourceOfferUpdateRequest;
import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.entity.OfferStatus;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.PartnerVerificationStatus;
import com.relieflink.backend.entity.ResourceOffer;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.exception.UnprocessableEntityException;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.PartnerOrganizationRepository;
import com.relieflink.backend.repository.ResourceOfferRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class ResourceOfferWorkflowService {

    private static final Logger log = LoggerFactory.getLogger(ResourceOfferWorkflowService.class);

    public static String requestTag(Long needId) {
        return "[REQ#" + needId + "]";
    }

    private final ResourceOfferRepository offerRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final AllocationRepository allocationRepository;
    private final AidNeedRepository aidNeedRepository;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;

    public ResourceOfferWorkflowService(
            ResourceOfferRepository offerRepository,
            PartnerOrganizationRepository partnerRepository,
            AllocationRepository allocationRepository,
            AidNeedRepository aidNeedRepository,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService) {
        this.offerRepository = offerRepository;
        this.partnerRepository = partnerRepository;
        this.allocationRepository = allocationRepository;
        this.aidNeedRepository = aidNeedRepository;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
    }

    @Transactional
    public ResourceOfferResponse createOffer(ResourceOfferCreateRequest req) {
        User current = securityUtils.getCurrentUser();
        PartnerOrganization partner = partnerRepository.findByOwner_UserId(current.getUserId())
                .orElseThrow(() -> new ForbiddenException(
                        "Only registered and verified partner organizations can publish resource offers"));

        // Mandatory ReliefLink business rule: ONLY verified partners can publish offers.
        if (partner.getVerificationStatus() != PartnerVerificationStatus.VERIFIED) {
            throw new ForbiddenException(
                    "Your partner organization is not verified yet (current status: "
                            + partner.getVerificationStatus() + "). Only VERIFIED partners can publish offers.");
        }

        validateDateWindow(req.availabilityStart(), req.availabilityEnd());

        String description = req.description() != null ? req.description().trim() : null;
        if (req.requestNeedId() != null) {
            AidNeed need = aidNeedRepository.findById(req.requestNeedId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Coordinator request not found with ID: " + req.requestNeedId()));
            if (need.getStatus() != AidNeedStatus.VERIFIED) {
                throw new ConflictException(
                        "Cannot submit an offer for request #" + req.requestNeedId()
                                + " (current status: " + need.getStatus() + ")");
            }
            String tag = requestTag(need.getNeedId());
            boolean alreadyOffered = offerRepository
                    .findByPartner_PartnerIdAndStatus(partner.getPartnerId(), OfferStatus.ACTIVE)
                    .stream()
                    .anyMatch(o -> o.getDescription() != null && o.getDescription().contains(tag));
            if (alreadyOffered) {
                throw new ConflictException(
                        "Your organization has already submitted an active offer for Coordinator Request #" + need.getNeedId());
            }
            if (description == null || description.isBlank()) {
                description = tag + " Offer for Coordinator Request #" + need.getNeedId();
            } else if (!description.contains(tag)) {
                description = tag + " " + description;
            }
        }

        ResourceOffer offer = new ResourceOffer();
        offer.setPartner(partner);
        offer.setCategory(req.category().trim());
        offer.setAvailableQuantity(req.availableQuantity());
        offer.setDescription(description);
        offer.setUnit(req.unit().trim());
        offer.setArea(req.area().trim());
        offer.setAvailabilityStart(req.availabilityStart());
        offer.setAvailabilityEnd(req.availabilityEnd());
        offer.setStatus(OfferStatus.ACTIVE);

        ResourceOffer saved = offerRepository.save(offer);
        auditTrailService.record(current, "RESOURCE_OFFER", saved.getOfferId(), "OFFER_CREATED",
                "Published offer: " + saved.getAvailableQuantity() + " " + saved.getUnit()
                        + " of " + saved.getCategory() + " by partner " + partner.getOrganizationName());
        return toResponse(saved);
    }

    @Transactional
    public ResourceOfferResponse updateOffer(Long offerId, ResourceOfferUpdateRequest req) {
        User current = securityUtils.getCurrentUser();
        ResourceOffer offer = offerRepository.findByIdForUpdate(offerId)
                .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found with ID: " + offerId));
        enforceOwnerOrAdmin(offer, current);
        validateDateWindow(req.availabilityStart(), req.availabilityEnd());

        long alreadyAllocated = allocationRepository.sumActiveAllocatedQuantityByOfferId(
                offerId, AllocationStatus.cancelled);
        if (req.availableQuantity() < alreadyAllocated) {
            throw new ConflictException(
                    "Available quantity (" + req.availableQuantity()
                            + ") cannot be reduced below already allocated quantity (" + alreadyAllocated + ")");
        }

        offer.setCategory(req.category().trim());
        offer.setAvailableQuantity(req.availableQuantity());
        offer.setDescription(req.description());
        offer.setUnit(req.unit().trim());
        offer.setArea(req.area().trim());
        offer.setAvailabilityStart(req.availabilityStart());
        offer.setAvailabilityEnd(req.availabilityEnd());

        ResourceOffer saved = offerRepository.save(offer);
        auditTrailService.record(current, "RESOURCE_OFFER", saved.getOfferId(), "OFFER_UPDATED",
                "Updated offer ID " + saved.getOfferId());
        return toResponse(saved);
    }

    @Transactional
    public ResourceOfferResponse updateStatus(Long offerId, ResourceOfferStatusRequest req) {
        User current = securityUtils.getCurrentUser();
        ResourceOffer offer = offerRepository.findByIdForUpdate(offerId)
                .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found with ID: " + offerId));
        enforceOwnerOrAdmin(offer, current);

        OfferStatus previous = offer.getStatus();
        OfferStatus next = req.status();
        if (next == OfferStatus.ACTIVE
                && offer.getAvailabilityEnd() != null
                && offer.getAvailabilityEnd().isBefore(LocalDate.now())) {
            throw new UnprocessableEntityException(
                    "Cannot activate an offer whose availability end date is in the past");
        }
        if (next != OfferStatus.ACTIVE && previous == OfferStatus.ACTIVE) {
            boolean hasInProgress = allocationRepository.existsByOffer_OfferIdAndStatusIn(
                    offerId, List.of(AllocationStatus.pending, AllocationStatus.approved, AllocationStatus.allocated));
            if (hasInProgress) {
                throw new ConflictException(
                        "Cannot change offer status to " + next + " while active in-progress allocations exist");
            }
        }
        offer.setStatus(next);
        ResourceOffer saved = offerRepository.save(offer);

        auditTrailService.record(current, "RESOURCE_OFFER", saved.getOfferId(), "OFFER_STATUS_CHANGED",
                "Offer status changed from " + previous + " to " + saved.getStatus());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public ResourceOfferResponse getById(Long offerId) {
        User current = securityUtils.getCurrentUser();
        ResourceOffer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new ResourceNotFoundException("Resource offer not found with ID: " + offerId));
        if (current.getRole() == Role.PARTNER) {
            enforceOwnerOrAdmin(offer, current);
        }
        return toResponse(offer);
    }

    @Transactional(readOnly = true)
    public PageResponse<ResourceOfferResponse> listOffers(
            OfferStatus status, String category, String area, Long partnerId, String q, Pageable pageable) {

        User current = securityUtils.getCurrentUser();
        Long scopedPartnerId = partnerId;
        if (current.getRole() == Role.PARTNER) {
            PartnerOrganization ownOrg = partnerRepository.findByOwner_UserId(current.getUserId()).orElse(null);
            if (ownOrg == null) {
                return PageResponse.from(Page.empty(pageable), this::toResponse);
            }
            scopedPartnerId = ownOrg.getPartnerId();
        }
        Long effectivePartnerId = scopedPartnerId;

        Specification<ResourceOffer> spec = (root, query, cb) -> {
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
            if (effectivePartnerId != null) {
                predicates.add(cb.equal(root.get("partner").get("partnerId"), effectivePartnerId));
            }
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("category")), pattern),
                        cb.like(cb.lower(root.get("area")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<ResourceOffer> page = offerRepository.findAll(spec, pageable);
        return PageResponse.from(page, this::toResponse);
    }

    /**
     * Scheduled expiry of stale offers whose availability_end is in the past.
     */
    @Scheduled(cron = "0 0 1 * * *")
    @Transactional
    public int expireStaleOffers() {
        List<ResourceOffer> stale = offerRepository.findByStatusAndAvailabilityEndBefore(
                OfferStatus.ACTIVE, LocalDate.now());
        for (ResourceOffer offer : stale) {
            offer.setStatus(OfferStatus.EXPIRED);
        }
        if (!stale.isEmpty()) {
            offerRepository.saveAll(stale);
            log.info("Scheduled expiry marked {} stale resource offer(s) as EXPIRED", stale.size());
        }
        return stale.size();
    }

    public ResourceOfferResponse toResponse(ResourceOffer offer) {
        long allocated = allocationRepository.sumActiveAllocatedQuantityByOfferId(
                offer.getOfferId(), AllocationStatus.cancelled);
        return ResourceOfferResponse.from(offer, allocated);
    }

    private void validateDateWindow(LocalDate start, LocalDate end) {
        if (start != null && end != null && end.isBefore(start)) {
            throw new BadRequestException("Availability end date cannot be before availability start date");
        }
    }

    private void enforceOwnerOrAdmin(ResourceOffer offer, User current) {
        boolean isOwner = offer.getPartner() != null
                && offer.getPartner().getOwner() != null
                && offer.getPartner().getOwner().getUserId().equals(current.getUserId());
        if (!isOwner && current.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You do not have permission to modify this resource offer");
        }
    }
}
