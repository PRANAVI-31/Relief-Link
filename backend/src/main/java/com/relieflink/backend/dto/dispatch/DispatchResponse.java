package com.relieflink.backend.dto.dispatch;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.Allocation;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.DispatchTask;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.ResourceOffer;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.entity.VolunteerProfile;

public record DispatchResponse(
        Long dispatchId,
        Long allocationId,
        Long needId,
        String category,
        String unit,
        String area,
        String needUrgency,
        String partnerName,
        String pickupArea,
        String pickupAddress,
        String pickupContactName,
        String pickupContactPhone,
        String pickupDescription,
        Long volunteerUserId,
        String volunteerName,
        String volunteerPhone,
        String volunteerCity,
        Integer assignedQuantity,
        LocalDateTime plannedAt,
        LocalDateTime acceptedAt,
        LocalDateTime declinedAt,
        LocalDateTime pickedUpAt,
        LocalDateTime deliveredAt,
        DispatchStatus status,
        String deliveryNotes,
        boolean overdue,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static DispatchResponse from(DispatchTask d, LocalDateTime overdueCutoff) {
        boolean isActive = d.getStatus() == DispatchStatus.pending
                || d.getStatus() == DispatchStatus.accepted
                || d.getStatus() == DispatchStatus.picked_up;
        boolean isOverdue = isActive && d.getPlannedAt() != null && d.getPlannedAt().isBefore(overdueCutoff);

        Allocation alloc = d.getAllocation();
        AidNeed need = alloc != null ? alloc.getNeed() : null;
        ResourceOffer offer = alloc != null ? alloc.getOffer() : null;
        PartnerOrganization partner = offer != null ? offer.getPartner() : null;
        VolunteerProfile vol = d.getVolunteer();
        User volUser = vol != null ? vol.getUser() : null;

        return new DispatchResponse(
                d.getDispatchId(),
                alloc != null ? alloc.getAllocationId() : null,
                need != null ? need.getNeedId() : null,
                need != null ? need.getCategory() : null,
                need != null ? need.getUnit() : null,
                need != null ? need.getArea() : null,
                need != null && need.getUrgency() != null ? need.getUrgency().name() : null,
                partner != null ? partner.getOrganizationName() : null,
                offer != null ? offer.getArea() : null,
                formatAddress(partner),
                partner != null ? partner.getContactPersonName() : null,
                partner != null ? partner.getContactPhone() : null,
                offer != null ? offer.getDescription() : null,
                volUser != null ? volUser.getUserId() : null,
                volUser != null ? volUser.getFullName() : null,
                volUser != null ? volUser.getPhoneNumber() : null,
                vol != null ? vol.getCity() : null,
                d.getAssignedQuantity(),
                d.getPlannedAt(),
                d.getAcceptedAt(),
                d.getDeclinedAt(),
                d.getPickedUpAt(),
                d.getDeliveredAt(),
                d.getStatus(),
                d.getDeliveryNotes(),
                isOverdue,
                d.getCreatedAt(),
                d.getUpdatedAt()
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
