package com.relieflink.backend.dto.report;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import com.relieflink.backend.dto.common.SafetyNoticeResponse;

/**
 * Verified fulfilment report adhering to the ReliefLink SDG measurement rule:
 * reports only actual platform records and distinguishes submitted, approved, and verified events.
 */
public record FulfilmentReportResponse(
        SafetyNoticeResponse safetyNotice,
        LocalDate fromDate,
        LocalDate toDate,
        String areaFilter,
        String categoryFilter,
        EventCounts eventCounts,
        List<AreaCategoryMetric> byAreaAndCategory,
        String methodologyNote
) {
    public record EventCounts(
            long submittedPublicNeeds,
            long approvedPublicNeeds,
            long totalAidNeeds,
            long verifiedAidNeeds,
            long partiallyFulfilledNeeds,
            long fulfilledNeeds,
            long totalAllocations,
            long completedAllocations,
            long verifiedDeliveryProofs,
            long pendingDeliveryProofs,
            long totalVerifiedDeliveredQuantity
    ) {}

    public record AreaCategoryMetric(
            String area,
            String category,
            String unit,
            long needCount,
            long requestedQuantity,
            long allocatedQuantity,
            long verifiedDeliveredQuantity,
            long fulfilledCount,
            long partiallyFulfilledCount,
            Map<String, Long> statusBreakdown
    ) {}
}
