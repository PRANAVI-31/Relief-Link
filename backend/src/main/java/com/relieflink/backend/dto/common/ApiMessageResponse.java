package com.relieflink.backend.dto.common;

import java.time.Instant;

public record ApiMessageResponse(
        Long id,
        String status,
        String message,
        Instant timestamp
) {
    public static ApiMessageResponse of(Long id, String status, String message) {
        return new ApiMessageResponse(id, status, message, Instant.now());
    }

    public static ApiMessageResponse of(String status, String message) {
        return new ApiMessageResponse(null, status, message, Instant.now());
    }
}
