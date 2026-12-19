package com.relieflink.backend.dto.proof;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.DeliveryProof;
import com.relieflink.backend.entity.DeliveryProofStatus;

public record DeliveryProofResponse(
        Long proofId,
        Long dispatchId,
        Long allocationId,
        Long needId,
        String proofUrl,
        LocalDateTime submittedAt,
        DeliveryProofStatus verificationStatus,
        Long reviewedByUserId,
        String reviewedByName,
        LocalDateTime reviewedAt,
        String reviewerNotes
) {
    public static DeliveryProofResponse from(DeliveryProof p) {
        Long allocationId = null;
        Long needId = null;
        if (p.getDispatch() != null && p.getDispatch().getAllocation() != null) {
            allocationId = p.getDispatch().getAllocation().getAllocationId();
            if (p.getDispatch().getAllocation().getNeed() != null) {
                needId = p.getDispatch().getAllocation().getNeed().getNeedId();
            }
        }
        return new DeliveryProofResponse(
                p.getProofId(),
                p.getDispatch() != null ? p.getDispatch().getDispatchId() : null,
                allocationId,
                needId,
                p.getProofUrl(),
                p.getSubmittedAt(),
                p.getVerificationStatus(),
                p.getReviewedBy() != null ? p.getReviewedBy().getUserId() : null,
                p.getReviewedBy() != null ? p.getReviewedBy().getFullName() : null,
                p.getReviewedAt(),
                p.getReviewerNotes()
        );
    }
}
