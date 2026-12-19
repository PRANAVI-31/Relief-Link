package com.relieflink.backend.dto.allocation;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.Allocation;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.ResourceOffer;

public record AllocationResponse(
        Long allocationId,
        Long needId,
        String needCategory,
        String needArea,
        String needUrgency,
        Long offerId,
        Long partnerId,
        String partnerName,
        String pickupArea,
        String pickupAddress,
        String pickupContactName,
        String pickupContactPhone,
        String pickupDescription,
        String unit,
        Long createdByUserId,
        String createdByName,
        Integer allocatedQuantity,
        long dispatchedQuantity,
        long remainingToDispatch,
        AllocationStatus status,
        LocalDateTime createdAt
) {
    public static AllocationResponse from(Allocation a, long dispatchedQty) {
        long remaining = Math.max(0L, a.getAllocatedQuantity() - dispatchedQty);
        AidNeed need = a.getNeed();
        ResourceOffer offer = a.getOffer();
        PartnerOrganization partner = offer != null ? offer.getPartner() : null;
        return new AllocationResponse(
                a.getAllocationId(),
                need != null ? need.getNeedId() : null,
                need != null ? need.getCategory() : null,
                need != null ? need.getArea() : null,
                need != null && need.getUrgency() != null ? need.getUrgency().name() : null,
                offer != null ? offer.getOfferId() : null,
                partner != null ? partner.getPartnerId() : null,
                partner != null ? partner.getOrganizationName() : null,
                offer != null ? offer.getArea() : null,
                formatAddress(partner),
                partner != null ? partner.getContactPersonName() : null,
                partner != null ? partner.getContactPhone() : null,
                offer != null ? offer.getDescription() : null,
                need != null ? need.getUnit() : null,
                a.getCreatedBy() != null ? a.getCreatedBy().getUserId() : null,
                a.getCreatedBy() != null ? a.getCreatedBy().getFullName() : null,
                a.getAllocatedQuantity(),
                dispatchedQty,
                remaining,
                a.getStatus(),
                a.getCreatedAt()
        );
    }

    private static String formatAddress(PartnerOrganization p) {
        if (p == null) {
            return null;
        }
        StringBuilder sb = new StringBuilder();
        if (p.getAddressLine() != null && !p.getAddressLine().isBlank()) {
            sb.append(p.getAddressLine().trim());
        }
        if (p.getCity() != null && !p.getCity().isBlank()) {
            if (!sb.isEmpty()) sb.append(", ");
            sb.append(p.getCity().trim());
        }
        if (p.getState() != null && !p.getState().isBlank()) {
            if (!sb.isEmpty()) sb.append(", ");
            sb.append(p.getState().trim());
        }
        if (p.getPincode() != null && !p.getPincode().isBlank()) {
            if (!sb.isEmpty()) sb.append(" - ");
            sb.append(p.getPincode().trim());
        }
        return sb.isEmpty() ? null : sb.toString();
    }
}
