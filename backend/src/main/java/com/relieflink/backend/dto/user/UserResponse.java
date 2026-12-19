package com.relieflink.backend.dto.user;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.AccountStatus;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;

public record UserResponse(
        Long userId,
        String fullName,
        String email,
        String phoneNumber,
        Role role,
        AccountStatus accountStatus,
        Boolean emailVerified,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static UserResponse from(User u) {
        return new UserResponse(
                u.getUserId(),
                u.getFullName(),
                u.getEmail(),
                u.getPhoneNumber(),
                u.getRole(),
                u.getAccountStatus(),
                u.getEmailVerified(),
                u.getCreatedAt(),
                u.getUpdatedAt()
        );
    }
}
