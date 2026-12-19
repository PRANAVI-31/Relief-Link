package com.relieflink.backend.dto.allocation;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AllocationCreateRequest(
        Long needId,

        @NotNull(message = "Offer ID is required")
        Long offerId,

        @NotNull(message = "Allocated quantity is required")
        @Positive(message = "Allocated quantity must be greater than zero")
        Integer allocatedQuantity
) {}
