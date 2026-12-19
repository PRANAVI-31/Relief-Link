package com.relieflink.backend.dto.coordinator;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CoordinatorProfileRequest(
        @Pattern(regexp = "^$|^[0-9+\\-]{7,15}$", message = "Phone number must be 7-15 digits")
        String phoneNumber,

        @Size(max = 150)
        String organizationName,

        @Size(max = 100)
        String designation,

        @Size(max = 100)
        String registrationNumber,

        @Size(max = 150)
        String serviceArea,

        @Size(max = 255)
        String documentReference
) {}
