package com.relieflink.backend.dto.need;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.NeedUrgency;

public record AidNeedResponse(
        Long needId,
        Long createdByUserId,
        String createdByName,
        Long verifiedByUserId,
        String verifiedByName,
        String category,
        Integer quantity,
        String unit,
        NeedUrgency urgency,
        String area,
        AidNeedStatus status,
        Long sourceSubmissionId,
        long allocatedQuantity,
        long deliveredQuantity,
        long remainingQuantity,
        boolean partiallyFulfilled,
        boolean myOfferSubmitted,
        long myOfferQuantity,
        long partnerOfferCount,
        long partnerOfferedQuantity,
        LocalDateTime createdAt
) {
    public static AidNeedResponse from(AidNeed n, long allocatedQty, long deliveredQty) {
        return from(n, allocatedQty, deliveredQty, false, 0L, 0L, 0L);
    }

    public static AidNeedResponse from(
            AidNeed n,
            long allocatedQty,
            long deliveredQty,
            boolean myOfferSubmitted,
            long myOfferQuantity,
            long partnerOfferCount,
            long partnerOfferedQuantity) {
        long remaining = Math.max(0L, n.getQuantity() - allocatedQty);
        boolean partial = deliveredQty > 0 && deliveredQty < n.getQuantity();
        return new AidNeedResponse(
                n.getNeedId(),
                n.getCreatedBy() != null ? n.getCreatedBy().getUserId() : null,
                n.getCreatedBy() != null ? n.getCreatedBy().getFullName() : null,
                n.getVerifiedBy() != null ? n.getVerifiedBy().getUserId() : null,
                n.getVerifiedBy() != null ? n.getVerifiedBy().getFullName() : null,
                n.getCategory(),
                n.getQuantity(),
                n.getUnit(),
                n.getUrgency(),
                n.getArea(),
                n.getStatus(),
                n.getSourceSubmission() != null ? n.getSourceSubmission().getSubmissionId() : null,
                allocatedQty,
                deliveredQty,
                remaining,
                partial,
                myOfferSubmitted,
                myOfferQuantity,
                partnerOfferCount,
                partnerOfferedQuantity,
                n.getCreatedAt()
        );
    }
}
