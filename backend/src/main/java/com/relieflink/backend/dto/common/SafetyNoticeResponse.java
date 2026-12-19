package com.relieflink.backend.dto.common;

public record SafetyNoticeResponse(
        String notice,
        String emergencyGuidance,
        String privacyStatement
) {
    public static final String DEFAULT_NOTICE =
            "ReliefLink coordinates non-emergency community aid only and does NOT replace official emergency services.";
    public static final String DEFAULT_GUIDANCE =
            "For urgent life-safety emergencies, immediately contact your local official emergency services (e.g., 112 / 911).";
    public static final String DEFAULT_PRIVACY =
            "Public views aggregate needs by approximate area and category and never expose personal contact details.";

    public static SafetyNoticeResponse defaultNotice() {
        return new SafetyNoticeResponse(DEFAULT_NOTICE, DEFAULT_GUIDANCE, DEFAULT_PRIVACY);
    }
}
