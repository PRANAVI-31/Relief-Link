package com.relieflink.backend.dto.dispatch;

import com.relieflink.backend.entity.DispatchStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DispatchStatusUpdateRequest(
        @NotNull(message = "Dispatch status is required")
        DispatchStatus status,

        @Size(max = 2000)
        String deliveryNotes
) {}
