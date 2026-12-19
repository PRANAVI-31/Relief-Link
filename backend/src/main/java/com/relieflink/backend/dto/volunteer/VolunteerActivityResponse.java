package com.relieflink.backend.dto.volunteer;

import java.util.List;

import com.relieflink.backend.dto.audit.AuditEventResponse;
import com.relieflink.backend.dto.dispatch.DispatchResponse;

public record VolunteerActivityResponse(
        Long userId,
        String fullName,
        String email,
        String phoneNumber,
        String city,
        String availabilityStatus,
        long totalAssigned,
        long pendingCount,
        long acceptedCount,
        long pickedUpCount,
        long deliveredCount,
        long declinedCount,
        long cancelledCount,
        long overdueCount,
        long verifiedDeliveriesCount,
        List<DispatchResponse> tasks,
        List<AuditEventResponse> recentActions
) {}
