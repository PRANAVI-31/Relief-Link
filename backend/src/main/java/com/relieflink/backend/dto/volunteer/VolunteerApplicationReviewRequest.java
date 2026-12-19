package com.relieflink.backend.dto.volunteer;

import com.relieflink.backend.entity.CoordinatorVerificationStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record VolunteerApplicationReviewRequest(
        @NotNull(message = "Verification status is required (APPROVED or REJECTED)")
        CoordinatorVerificationStatus verificationStatus,

        @Size(max = 2000)
        String reviewRemarks
) {}
