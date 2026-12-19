package com.relieflink.backend.dto.volunteer;

import com.relieflink.backend.entity.VolunteerAvailabilityStatus;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record VolunteerProfileRequest(
        @Min(value = 18, message = "Volunteer must be at least 18 years old")
        @Max(value = 100, message = "Age must be valid")
        Integer age,

        @Size(max = 255)
        String address,

        @Size(max = 100)
        String city,

        @Size(max = 100)
        String state,

        @Size(max = 2000)
        String skills,

        @Size(max = 100)
        String availability,

        @Size(max = 2000)
        String experience,

        @Pattern(regexp = "^$|^[0-9+\\-]{7,15}$", message = "Emergency contact must be 7-15 digits")
        String emergencyContact,

        @Size(max = 50)
        String idProofType,

        @Size(max = 50)
        String idProofNumber,

        VolunteerAvailabilityStatus availabilityStatus
) {}
