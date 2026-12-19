package com.relieflink.backend.dto.need;

import com.relieflink.backend.entity.NeedUrgency;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record AidNeedUpdateRequest(
        @NotBlank(message = "Category is required")
        @Size(max = 100)
        String category,

        @NotNull(message = "Quantity is required")
        @Positive(message = "Quantity must be greater than zero")
        Integer quantity,

        @NotBlank(message = "Unit is required")
        @Size(max = 30)
        String unit,

        @NotNull(message = "Urgency is required")
        NeedUrgency urgency,

        @NotBlank(message = "Approximate area is required")
        @Size(max = 255)
        String area
) {}
