package com.relieflink.backend.dto.allocation;

import com.relieflink.backend.entity.AllocationStatus;

import jakarta.validation.constraints.NotNull;

public record AllocationStatusUpdateRequest(
        @NotNull(message = "Allocation status is required")
        AllocationStatus status
) {}
