package com.relieflink.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.partner.PartnerReviewResponse;
import com.relieflink.backend.service.workflow.PartnerWorkflowService;

/**
 * Immutable partner verification review history (read-only). Reviews are created via POST /api/partners/{id}/review.
 */
@RestController
@RequestMapping("/api/partner-verification-reviews")
@PreAuthorize("hasAnyRole('ADMIN', 'PARTNER')")
public class PartnerVerificationReviewController {

    private final PartnerWorkflowService partnerService;

    public PartnerVerificationReviewController(PartnerWorkflowService partnerService) {
        this.partnerService = partnerService;
    }

    @GetMapping("/partner/{partnerId}")
    public ResponseEntity<List<PartnerReviewResponse>> listByPartner(@PathVariable Long partnerId) {
        return ResponseEntity.ok(partnerService.listReviews(partnerId));
    }
}
