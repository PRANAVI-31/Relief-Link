package com.relieflink.backend.dto.coordinator;

import com.relieflink.backend.entity.CoordinatorVerificationStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CoordinatorApplicationReviewRequest(
        @NotNull(message = "Verification status is required (APPROVED or REJECTED)")
        CoordinatorVerificationStatus verificationStatus,

        @Size(max = 2000)
        String reviewRemarks,

        @Size(max = 150)
        String assignedServiceArea
) {}
