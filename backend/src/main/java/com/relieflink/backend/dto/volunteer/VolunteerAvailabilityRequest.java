package com.relieflink.backend.dto.volunteer;

import com.relieflink.backend.entity.VolunteerAvailabilityStatus;

import jakarta.validation.constraints.NotNull;

public record VolunteerAvailabilityRequest(
        @NotNull(message = "Availability status is required (AVAILABLE or UNAVAILABLE)")
        VolunteerAvailabilityStatus availabilityStatus
) {}
