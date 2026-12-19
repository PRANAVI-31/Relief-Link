package com.relieflink.backend.dto.offer;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ResourceOfferCreateRequest(
        @NotBlank(message = "Category is required")
        @Size(max = 100)
        String category,

        @NotNull(message = "Available quantity is required")
        @Positive(message = "Available quantity must be greater than zero")
        Integer availableQuantity,

        @Size(max = 2000)
        String description,

        @NotBlank(message = "Unit is required")
        @Size(max = 30)
        String unit,

        @NotBlank(message = "Area is required")
        @Size(max = 255)
        String area,

        LocalDate availabilityStart,
        LocalDate availabilityEnd,
        Long requestNeedId
) {}
