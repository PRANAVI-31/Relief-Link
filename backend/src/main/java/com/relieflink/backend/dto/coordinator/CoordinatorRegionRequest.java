package com.relieflink.backend.dto.coordinator;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CoordinatorRegionRequest(
        @NotBlank(message = "Assigned region / service area is required")
        @Size(max = 150)
        String serviceArea
) {}
