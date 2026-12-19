package com.relieflink.backend.dto.submission;

import java.util.List;

import com.relieflink.backend.dto.common.SafetyNoticeResponse;

/**
 * Privacy-safe aggregated view of needs for public users.
 * Never includes personal names, phone numbers, or exact street addresses.
 */
public record PublicNeedSummaryResponse(
        SafetyNoticeResponse safetyNotice,
        long totalOpenNeeds,
        long totalFulfilledNeeds,
        List<AreaCategorySummary> breakdown
) {
    public record AreaCategorySummary(
            String area,
            String category,
            String unit,
            String status,
            long needCount,
            long totalQuantity
    ) {}
}
