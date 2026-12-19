package com.relieflink.backend.dto.partner;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.PartnerVerificationReview;
import com.relieflink.backend.entity.PartnerVerificationStatus;
import com.relieflink.backend.entity.ReviewAction;

public record PartnerReviewResponse(
        Long reviewId,
        Long partnerId,
        String organizationName,
        Long adminUserId,
        String adminName,
        PartnerVerificationStatus previousStatus,
        PartnerVerificationStatus newStatus,
        ReviewAction reviewAction,
        String reviewRemarks,
        LocalDateTime reviewedAt
) {
    public static PartnerReviewResponse from(PartnerVerificationReview r) {
        return new PartnerReviewResponse(
                r.getReviewId(),
                r.getPartner() != null ? r.getPartner().getPartnerId() : null,
                r.getPartner() != null ? r.getPartner().getOrganizationName() : null,
                r.getAdminUser() != null ? r.getAdminUser().getUserId() : null,
                r.getAdminUser() != null ? r.getAdminUser().getFullName() : null,
                r.getPreviousStatus(),
                r.getNewStatus(),
                r.getReviewAction(),
                r.getReviewRemarks(),
                r.getReviewedAt()
        );
    }
}
