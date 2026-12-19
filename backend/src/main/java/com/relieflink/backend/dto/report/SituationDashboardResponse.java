package com.relieflink.backend.dto.report;

import java.util.List;
import java.util.Map;

import com.relieflink.backend.dto.common.SafetyNoticeResponse;

public record SituationDashboardResponse(
        SafetyNoticeResponse safetyNotice,
        long openNeedsCount,
        long pendingNeedsCount,
        long verifiedNeedsCount,
        long partiallyFulfilledNeedsCount,
        long fulfilledNeedsCount,
        long activeOffersCount,
        long totalOfferRemainingUnits,
        long activeAllocationsCount,
        long overdueDispatchesCount,
        long pendingPartnerVerifications,
        long pendingCoordinatorApplications,
        long pendingPublicSubmissions,
        long pendingDeliveryProofs,
        Map<String, Long> needsByUrgency,
        List<CategorySnapshot> byCategory
) {
    public record CategorySnapshot(
            String category,
            long openNeedsQty,
            long availableOfferRemainingQty,
            long verifiedDeliveredQty
    ) {}
}
