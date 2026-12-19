package com.relieflink.backend.dto.partner;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.relieflink.backend.entity.OrganizationType;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.PartnerVerificationStatus;

public record PartnerResponse(
        Long partnerId,
        String applicationNumber,
        String organizationName,
        OrganizationType organizationType,
        String organizationDescription,
        Long ownerUserId,
        String ownerName,
        String contactPersonName,
        String contactEmail,
        String contactPhone,
        String websiteUrl,
        String registrationType,
        String registrationNumber,
        String registrationAuthority,
        LocalDate registrationDate,
        LocalDate registrationExpiryDate,
        String serviceArea,
        String addressLine,
        String city,
        String state,
        String pincode,
        PartnerVerificationStatus verificationStatus,
        LocalDateTime submittedAt,
        Long reviewedByUserId,
        String reviewedByName,
        LocalDateTime reviewedAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        long documentCount
) {
    public static PartnerResponse from(PartnerOrganization p) {
        return from(p, 0L);
    }

    public static PartnerResponse from(PartnerOrganization p, long documentCount) {
        return new PartnerResponse(
                p.getPartnerId(),
                p.getApplicationNumber(),
                p.getOrganizationName(),
                p.getOrganizationType(),
                p.getOrganizationDescription(),
                p.getOwner() != null ? p.getOwner().getUserId() : null,
                p.getOwner() != null ? p.getOwner().getFullName() : null,
                p.getContactPersonName(),
                p.getContactEmail(),
                p.getContactPhone(),
                p.getWebsiteUrl(),
                p.getRegistrationType(),
                p.getRegistrationNumber(),
                p.getRegistrationAuthority(),
                p.getRegistrationDate(),
                p.getRegistrationExpiryDate(),
                p.getServiceArea(),
                p.getAddressLine(),
                p.getCity(),
                p.getState(),
                p.getPincode(),
                p.getVerificationStatus(),
                p.getSubmittedAt(),
                p.getReviewedBy() != null ? p.getReviewedBy().getUserId() : null,
                p.getReviewedBy() != null ? p.getReviewedBy().getFullName() : null,
                p.getReviewedAt(),
                p.getCreatedAt(),
                p.getUpdatedAt(),
                documentCount
        );
    }
}
