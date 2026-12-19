package com.relieflink.backend.service.workflow;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.relieflink.backend.dto.offer.ResourceOfferCreateRequest;
import com.relieflink.backend.dto.offer.ResourceOfferStatusRequest;
import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.OfferStatus;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.PartnerVerificationStatus;
import com.relieflink.backend.entity.ResourceOffer;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.exception.UnprocessableEntityException;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.PartnerOrganizationRepository;
import com.relieflink.backend.repository.ResourceOfferRepository;
import com.relieflink.backend.security.SecurityUtils;

@ExtendWith(MockitoExtension.class)
class ResourceOfferWorkflowServiceTest {

    @Mock ResourceOfferRepository offerRepository;
    @Mock PartnerOrganizationRepository partnerRepository;
    @Mock AllocationRepository allocationRepository;
    @Mock AidNeedRepository aidNeedRepository;
    @Mock SecurityUtils securityUtils;
    @Mock AuditTrailService auditTrailService;

    private ResourceOfferWorkflowService service() {
        return new ResourceOfferWorkflowService(
                offerRepository, partnerRepository, allocationRepository,
                aidNeedRepository, securityUtils, auditTrailService);
    }

    @Test
    void unverifiedPartnerCannotPublishOffer() {
        User partnerUser = new User();
        partnerUser.setUserId(2L);
        partnerUser.setRole(Role.PARTNER);

        PartnerOrganization unverified = new PartnerOrganization();
        unverified.setPartnerId(20L);
        unverified.setVerificationStatus(PartnerVerificationStatus.PENDING);

        when(securityUtils.getCurrentUser()).thenReturn(partnerUser);
        when(partnerRepository.findByOwner_UserId(2L)).thenReturn(Optional.of(unverified));

        assertThrows(ForbiddenException.class, () -> service().createOffer(
                new ResourceOfferCreateRequest("Food Kits", 50, "Dry rations", "packs", "Zone B", null, null, null)));
        verify(offerRepository, never()).save(any());
    }

    @Test
    void partnerCannotReadAnotherPartnersOffer() {
        User ownerUser = new User();
        ownerUser.setUserId(1L);
        ownerUser.setRole(Role.PARTNER);

        User otherPartnerUser = new User();
        otherPartnerUser.setUserId(2L);
        otherPartnerUser.setRole(Role.PARTNER);

        PartnerOrganization ownerOrg = new PartnerOrganization();
        ownerOrg.setPartnerId(10L);
        ownerOrg.setOwner(ownerUser);

        ResourceOffer offer = new ResourceOffer();
        offer.setOfferId(99L);
        offer.setPartner(ownerOrg);

        when(securityUtils.getCurrentUser()).thenReturn(otherPartnerUser);
        when(offerRepository.findById(99L)).thenReturn(Optional.of(offer));

        assertThrows(ForbiddenException.class, () -> service().getById(99L));
    }

    @Test
    void cannotReactivateExpiredOfferWithPastEndDate() {
        User ownerUser = new User();
        ownerUser.setUserId(1L);
        ownerUser.setRole(Role.PARTNER);

        PartnerOrganization ownerOrg = new PartnerOrganization();
        ownerOrg.setPartnerId(10L);
        ownerOrg.setOwner(ownerUser);

        ResourceOffer offer = new ResourceOffer();
        offer.setOfferId(77L);
        offer.setPartner(ownerOrg);
        offer.setStatus(OfferStatus.EXPIRED);
        offer.setAvailabilityEnd(LocalDate.now().minusDays(2));

        when(securityUtils.getCurrentUser()).thenReturn(ownerUser);
        when(offerRepository.findByIdForUpdate(77L)).thenReturn(Optional.of(offer));

        assertThrows(UnprocessableEntityException.class,
                () -> service().updateStatus(77L, new ResourceOfferStatusRequest(OfferStatus.ACTIVE)));
    }

    @Test
    void duplicateOfferForSameCoordinatorRequestIsBlocked() {
        User partnerUser = new User();
        partnerUser.setUserId(5L);
        partnerUser.setRole(Role.PARTNER);

        PartnerOrganization verified = new PartnerOrganization();
        verified.setPartnerId(15L);
        verified.setVerificationStatus(PartnerVerificationStatus.VERIFIED);

        AidNeed need = new AidNeed();
        need.setNeedId(42L);
        need.setStatus(AidNeedStatus.VERIFIED);

        ResourceOffer existing = new ResourceOffer();
        existing.setOfferId(10L);
        existing.setDescription("[REQ#42] Already offered");
        existing.setStatus(OfferStatus.ACTIVE);

        when(securityUtils.getCurrentUser()).thenReturn(partnerUser);
        when(partnerRepository.findByOwner_UserId(5L)).thenReturn(Optional.of(verified));
        when(aidNeedRepository.findById(42L)).thenReturn(Optional.of(need));
        when(offerRepository.findByPartner_PartnerIdAndStatus(15L, OfferStatus.ACTIVE))
                .thenReturn(List.of(existing));

        assertThrows(ConflictException.class, () -> service().createOffer(
                new ResourceOfferCreateRequest("Water", 20, "Cans", "cans", "Zone A", null, null, 42L)));
        verify(offerRepository, never()).save(any());
    }
}
