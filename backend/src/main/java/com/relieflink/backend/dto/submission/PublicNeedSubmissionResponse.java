package com.relieflink.backend.dto.submission;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.NeedUrgency;
import com.relieflink.backend.entity.PublicNeedSubmission;
import com.relieflink.backend.entity.SubmissionStatus;

public record PublicNeedSubmissionResponse(
        Long submissionId,
        String submitterName,
        String contactNumber,
        String category,
        Integer quantity,
        String unit,
        NeedUrgency urgency,
        String area,
        Integer peopleAffected,
        String description,
        SubmissionStatus status,
        Long reviewedByUserId,
        String reviewedByName,
        LocalDateTime reviewedAt,
        String reviewRemarks,
        Long duplicateOfSubmissionId,
        LocalDateTime createdAt
) {
    public static PublicNeedSubmissionResponse from(PublicNeedSubmission s) {
        return new PublicNeedSubmissionResponse(
                s.getSubmissionId(),
                s.getSubmitterName(),
                s.getContactNumber(),
                s.getCategory(),
                s.getQuantity(),
                s.getUnit(),
                s.getUrgency(),
                s.getArea(),
                s.getPeopleAffected(),
                s.getDescription(),
                s.getStatus(),
                s.getReviewedBy() != null ? s.getReviewedBy().getUserId() : null,
                s.getReviewedBy() != null ? s.getReviewedBy().getFullName() : null,
                s.getReviewedAt(),
                s.getReviewRemarks(),
                s.getDuplicateOfSubmission() != null ? s.getDuplicateOfSubmission().getSubmissionId() : null,
                s.getCreatedAt()
        );
    }
}
