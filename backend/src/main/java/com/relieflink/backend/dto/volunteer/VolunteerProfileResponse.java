package com.relieflink.backend.dto.volunteer;

import com.relieflink.backend.entity.VolunteerAvailabilityStatus;
import com.relieflink.backend.entity.VolunteerProfile;

public record VolunteerProfileResponse(
        Long profileId,
        Long userId,
        String fullName,
        String email,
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
        VolunteerAvailabilityStatus availabilityStatus,
        boolean hasDocument,
        long assignedTaskCount,
        long activeTaskCount,
        long deliveredTaskCount,
        long declinedTaskCount
) {
    public static VolunteerProfileResponse from(VolunteerProfile v) {
        return from(v, false, 0L, 0L, 0L, 0L);
    }

    public static VolunteerProfileResponse from(VolunteerProfile v, boolean hasDocument) {
        return from(v, hasDocument, 0L, 0L, 0L, 0L);
    }

    public static VolunteerProfileResponse from(
            VolunteerProfile v,
            boolean hasDocument,
            long assignedTaskCount,
            long activeTaskCount,
            long deliveredTaskCount,
            long declinedTaskCount) {
        return new VolunteerProfileResponse(
                v.getProfileId(),
                v.getUser() != null ? v.getUser().getUserId() : null,
                v.getUser() != null ? v.getUser().getFullName() : null,
                v.getUser() != null ? v.getUser().getEmail() : null,
                v.getUser() != null ? v.getUser().getPhoneNumber() : null,
                v.getAge(),
                v.getAddress(),
                v.getCity(),
                v.getState(),
                v.getSkills(),
                v.getAvailability(),
                v.getExperience(),
                v.getEmergencyContact(),
                v.getIdProofType(),
                v.getIdProofNumber(),
                v.getDocumentReference(),
                v.getAvailabilityStatus(),
                hasDocument,
                assignedTaskCount,
                activeTaskCount,
                deliveredTaskCount,
                declinedTaskCount
        );
    }
}
