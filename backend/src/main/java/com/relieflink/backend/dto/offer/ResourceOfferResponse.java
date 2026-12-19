package com.relieflink.backend.dto.offer;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.relieflink.backend.entity.OfferStatus;
import com.relieflink.backend.entity.ResourceOffer;

public record ResourceOfferResponse(
        Long offerId,
        Long partnerId,
        String partnerName,
        String category,
        Integer availableQuantity,
        long allocatedQuantity,
        long remainingBalance,
        String description,
        String unit,
        String area,
        LocalDate availabilityStart,
        LocalDate availabilityEnd,
        OfferStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static ResourceOfferResponse from(ResourceOffer o, long allocatedQty) {
        long remaining = Math.max(0L, o.getAvailableQuantity() - allocatedQty);
        return new ResourceOfferResponse(
                o.getOfferId(),
                o.getPartner() != null ? o.getPartner().getPartnerId() : null,
                o.getPartner() != null ? o.getPartner().getOrganizationName() : null,
                o.getCategory(),
                o.getAvailableQuantity(),
                allocatedQty,
                remaining,
                o.getDescription(),
                o.getUnit(),
                o.getArea(),
                o.getAvailabilityStart(),
                o.getAvailabilityEnd(),
                o.getStatus(),
                o.getCreatedAt(),
                o.getUpdatedAt()
        );
    }
}
