package com.relieflink.backend.dto.auth;

import com.relieflink.backend.dto.user.UserResponse;

public record AuthResponse(
        String token,
        String tokenType,
        long expiresInMs,
        UserResponse user,
        boolean approvalRequired,
        String message
) {
    public static AuthResponse bearer(String token, long expiresInMs, UserResponse user) {
        return new AuthResponse(token, "Bearer", expiresInMs, user, false, null);
    }

    public static AuthResponse pendingApproval(UserResponse user, String message) {
        return new AuthResponse(null, null, 0L, user, true, message);
    }
}
