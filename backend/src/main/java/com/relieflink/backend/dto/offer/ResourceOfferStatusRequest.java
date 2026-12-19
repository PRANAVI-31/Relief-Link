package com.relieflink.backend.dto.offer;

import com.relieflink.backend.entity.OfferStatus;

import jakarta.validation.constraints.NotNull;

public record ResourceOfferStatusRequest(
        @NotNull(message = "Offer status is required (ACTIVE, INACTIVE, or EXPIRED)")
        OfferStatus status
) {}
