package com.relieflink.backend.dto.submission;

import com.relieflink.backend.entity.SubmissionStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PublicNeedSubmissionReviewRequest(
        @NotNull(message = "Review status is required")
        SubmissionStatus status,

        @Size(max = 2000)
        String reviewRemarks,

        Long duplicateOfSubmissionId
) {}
