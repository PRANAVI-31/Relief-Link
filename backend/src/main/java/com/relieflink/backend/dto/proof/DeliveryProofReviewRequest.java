package com.relieflink.backend.dto.proof;

import com.relieflink.backend.entity.DeliveryProofStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DeliveryProofReviewRequest(
        @NotNull(message = "Verification status is required (verified or rejected)")
        DeliveryProofStatus verificationStatus,

        @Size(max = 2000)
        String reviewerNotes
) {}
