package com.relieflink.backend.dto.submission;

import com.relieflink.backend.entity.NeedUrgency;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record PublicNeedSubmissionRequest(
        @NotBlank(message = "Submitter name is required")
        @Size(max = 100)
        String submitterName,

        @NotBlank(message = "Contact number is required")
        @Pattern(regexp = "^[0-9+\\-]{7,15}$", message = "Contact number must be 7-15 digits")
        String contactNumber,

        @NotBlank(message = "Category is required")
        @Size(max = 100)
        String category,

        @NotNull(message = "Quantity is required")
        @Positive(message = "Quantity must be greater than zero")
        Integer quantity,

        @NotBlank(message = "Unit is required")
        @Size(max = 30)
        String unit,

        NeedUrgency urgency,

        @NotBlank(message = "Approximate area is required")
        @Size(max = 255)
        String area,

        @Positive(message = "People affected must be greater than zero")
        Integer peopleAffected,

        @Size(max = 2000)
        String description
) {}
