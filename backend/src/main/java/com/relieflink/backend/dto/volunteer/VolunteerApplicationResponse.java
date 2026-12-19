package com.relieflink.backend.dto.volunteer;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.CoordinatorVerificationStatus;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.entity.VolunteerApplication;
import com.relieflink.backend.entity.VolunteerAvailabilityStatus;
import com.relieflink.backend.entity.VolunteerProfile;

public record VolunteerApplicationResponse(
        Long applicationId,
        Long userId,
        String userName,
        String userEmail,
        String phoneNumber,
        Integer age,
        String address,
        String city,
        String state,
        String skills,
        String availability,
        String experience,
        String emergencyContact,
        String idProofType,
        String idProofNumber,
        String documentReference,
        boolean hasDocument,
        VolunteerAvailabilityStatus availabilityStatus,
        CoordinatorVerificationStatus verificationStatus,
        Long reviewedByUserId,
        String reviewedByName,
        LocalDateTime submittedAt,
        LocalDateTime reviewedAt,
        String reviewRemarks
) {
    public static VolunteerApplicationResponse from(VolunteerApplication a, VolunteerProfile p, boolean hasDocument) {
        User u = a.getUser();
        return new VolunteerApplicationResponse(
                a.getApplicationId(),
                u != null ? u.getUserId() : null,
                u != null ? u.getFullName() : null,
                u != null ? u.getEmail() : null,
                u != null ? u.getPhoneNumber() : null,
                p != null ? p.getAge() : null,
                p != null ? p.getAddress() : null,
                p != null ? p.getCity() : null,
                p != null ? p.getState() : null,
                p != null ? p.getSkills() : null,
                p != null ? p.getAvailability() : null,
                p != null ? p.getExperience() : null,
                p != null ? p.getEmergencyContact() : null,
                p != null ? p.getIdProofType() : null,
                p != null ? p.getIdProofNumber() : null,
                p != null ? p.getDocumentReference() : null,
                hasDocument,
                p != null ? p.getAvailabilityStatus() : null,
                a.getVerificationStatus(),
                a.getReviewedBy() != null ? a.getReviewedBy().getUserId() : null,
                a.getReviewedBy() != null ? a.getReviewedBy().getFullName() : null,
                a.getSubmittedAt(),
                a.getReviewedAt(),
                a.getReviewRemarks()
        );
    }
}
