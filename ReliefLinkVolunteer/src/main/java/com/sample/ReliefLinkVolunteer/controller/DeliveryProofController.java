
package com.sample.ReliefLinkVolunteer.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.sample.ReliefLinkVolunteer.dto.DeliveryProofRequest;
import com.sample.ReliefLinkVolunteer.entity.DeliveryProof;
import com.sample.ReliefLinkVolunteer.security.CustomUserDetails;
import com.sample.ReliefLinkVolunteer.service.DeliveryProofService;

@RestController
@RequestMapping("/api/volunteers/tasks/{dispatchId}/proof")
public class DeliveryProofController {

    private final DeliveryProofService proofService;

    public DeliveryProofController(DeliveryProofService proofService) {
        this.proofService = proofService;
    }

    // Submit Delivery Proof
    @PostMapping
    public ResponseEntity<DeliveryProof> submitProof(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long dispatchId,
            @Valid @RequestBody DeliveryProofRequest request) {

        DeliveryProof proof = proofService.submitProof(
                user.getUserId(), dispatchId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(proof);
    }

    // View Proofs for a Task
    @GetMapping
    public ResponseEntity<List<DeliveryProof>> getProofs(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long dispatchId) {

        return ResponseEntity.ok(
                proofService.getProofs(user.getUserId(), dispatchId));
    }
}
