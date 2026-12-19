package com.relieflink.backend.dto.coordinator;

import com.relieflink.backend.entity.CoordinatorProfile;

public record CoordinatorProfileResponse(
        Long profileId,
        Long userId,
        String fullName,
        String email,
        String phoneNumber,
        String organizationName,
        String designation,
        String registrationNumber,
        String serviceArea,
        String documentReference
) {
    public static CoordinatorProfileResponse from(CoordinatorProfile p) {
        return new CoordinatorProfileResponse(
                p.getProfileId(),
                p.getUser() != null ? p.getUser().getUserId() : null,
                p.getUser() != null ? p.getUser().getFullName() : null,
                p.getUser() != null ? p.getUser().getEmail() : null,
                p.getPhoneNumber(),
                p.getOrganizationName(),
                p.getDesignation(),
                p.getRegistrationNumber(),
                p.getServiceArea(),
                p.getDocumentReference()
        );
    }
}
