package com.relieflink.backend.dto.coordinator;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.CoordinatorApplication;
import com.relieflink.backend.entity.CoordinatorProfile;
import com.relieflink.backend.entity.CoordinatorVerificationStatus;

public record CoordinatorApplicationResponse(
        Long applicationId,
        Long userId,
        String userName,
        String userEmail,
        String phoneNumber,
        String organizationName,
        String designation,
        String registrationNumber,
        String serviceArea,
        String documentReference,
        boolean hasDocument,
        CoordinatorVerificationStatus verificationStatus,
        Long reviewedByUserId,
        String reviewedByName,
        LocalDateTime submittedAt,
        LocalDateTime reviewedAt,
        String reviewRemarks
) {
    public static CoordinatorApplicationResponse from(CoordinatorApplication a) {
        return from(a, null, false);
    }

    public static CoordinatorApplicationResponse from(
            CoordinatorApplication a, CoordinatorProfile p, boolean hasDocument) {
        return new CoordinatorApplicationResponse(
                a.getApplicationId(),
                a.getUser() != null ? a.getUser().getUserId() : null,
                a.getUser() != null ? a.getUser().getFullName() : null,
                a.getUser() != null ? a.getUser().getEmail() : null,
                p != null && p.getPhoneNumber() != null ? p.getPhoneNumber()
                        : (a.getUser() != null ? a.getUser().getPhoneNumber() : null),
                p != null ? p.getOrganizationName() : null,
                p != null ? p.getDesignation() : null,
                p != null ? p.getRegistrationNumber() : null,
                p != null ? p.getServiceArea() : null,
                p != null ? p.getDocumentReference() : null,
                hasDocument,
                a.getVerificationStatus(),
                a.getReviewedBy() != null ? a.getReviewedBy().getUserId() : null,
                a.getReviewedBy() != null ? a.getReviewedBy().getFullName() : null,
                a.getSubmittedAt(),
                a.getReviewedAt(),
                a.getReviewRemarks()
        );
    }
}
