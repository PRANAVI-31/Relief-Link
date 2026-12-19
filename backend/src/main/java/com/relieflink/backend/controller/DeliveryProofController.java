package com.relieflink.backend.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.proof.DeliveryProofResponse;
import com.relieflink.backend.dto.proof.DeliveryProofReviewRequest;
import com.relieflink.backend.entity.DeliveryProofStatus;
import com.relieflink.backend.service.workflow.DeliveryProofWorkflowService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/delivery-proofs")
public class DeliveryProofController {

    private final DeliveryProofWorkflowService proofService;

    public DeliveryProofController(DeliveryProofWorkflowService proofService) {
        this.proofService = proofService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<PageResponse<DeliveryProofResponse>> listProofs(
            @RequestParam(required = false) DeliveryProofStatus status,
            @RequestParam(required = false) Long dispatchId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "proofId");
        return ResponseEntity.ok(proofService.listProofs(status, dispatchId, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<DeliveryProofResponse> getProofById(@PathVariable Long id) {
        return ResponseEntity.ok(proofService.getById(id));
    }

    @PostMapping("/{id}/review")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<DeliveryProofResponse> reviewProof(
            @PathVariable Long id,
            @Valid @RequestBody DeliveryProofReviewRequest request) {
        return ResponseEntity.ok(proofService.reviewProof(id, request));
    }
}
