package com.relieflink.backend.dto.partner;

import com.relieflink.backend.entity.ReviewAction;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PartnerReviewRequest(
        @NotNull(message = "Review action is required (APPROVE, REJECT, or REQUEST_CORRECTION)")
        ReviewAction reviewAction,

        @Size(max = 2000, message = "Review remarks must not exceed 2000 characters")
        String reviewRemarks
) {}
