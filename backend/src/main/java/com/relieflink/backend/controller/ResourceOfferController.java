package com.relieflink.backend.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.offer.ResourceOfferCreateRequest;
import com.relieflink.backend.dto.offer.ResourceOfferResponse;
import com.relieflink.backend.dto.offer.ResourceOfferStatusRequest;
import com.relieflink.backend.dto.offer.ResourceOfferUpdateRequest;
import com.relieflink.backend.entity.OfferStatus;
import com.relieflink.backend.service.workflow.ResourceOfferWorkflowService;

import jakarta.validation.Valid;

@RestController
@RequestMapping({"/api/offers", "/api/resource-offers"})
public class ResourceOfferController {

    private final ResourceOfferWorkflowService offerService;

    public ResourceOfferController(ResourceOfferWorkflowService offerService) {
        this.offerService = offerService;
    }

    @PostMapping
    @PreAuthorize("hasRole('PARTNER')")
    public ResponseEntity<ResourceOfferResponse> createOffer(
            @Valid @RequestBody ResourceOfferCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(offerService.createOffer(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN', 'PARTNER')")
    public ResponseEntity<PageResponse<ResourceOfferResponse>> listOffers(
            @RequestParam(required = false) OfferStatus status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) Long partnerId,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "offerId");
        return ResponseEntity.ok(offerService.listOffers(status, category, area, partnerId, q, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN', 'PARTNER')")
    public ResponseEntity<ResourceOfferResponse> getOfferById(@PathVariable Long id) {
        return ResponseEntity.ok(offerService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('PARTNER')")
    public ResponseEntity<ResourceOfferResponse> updateOffer(
            @PathVariable Long id,
            @Valid @RequestBody ResourceOfferUpdateRequest request) {
        return ResponseEntity.ok(offerService.updateOffer(id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('PARTNER')")
    public ResponseEntity<ResourceOfferResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ResourceOfferStatusRequest request) {
        return ResponseEntity.ok(offerService.updateStatus(id, request));
    }
}
