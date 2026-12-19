package com.relieflink.backend.dto.report;

import java.util.Map;

import com.relieflink.backend.dto.common.SafetyNoticeResponse;
import com.relieflink.backend.entity.Role;

public record RoleDashboardResponse(
        SafetyNoticeResponse safetyNotice,
        Role role,
        Long userId,
        String fullName,
        Map<String, Object> metrics
) {}
