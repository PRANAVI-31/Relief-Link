package com.relieflink.backend.dto.dispatch;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record DispatchCreateRequest(
        @NotNull(message = "Allocation ID is required")
        Long allocationId,

        @NotNull(message = "Volunteer user ID is required")
        Long volunteerUserId,

        @NotNull(message = "Assigned quantity is required")
        @Positive(message = "Assigned quantity must be greater than zero")
        Integer assignedQuantity,

        LocalDateTime plannedAt,

        @Size(max = 2000)
        String deliveryNotes
) {}
