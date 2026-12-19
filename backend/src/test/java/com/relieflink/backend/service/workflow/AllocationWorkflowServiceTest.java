package com.relieflink.backend.service.workflow;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.relieflink.backend.dto.allocation.AllocationCreateRequest;
import com.relieflink.backend.dto.allocation.AllocationResponse;
import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.Allocation;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.OfferStatus;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.PartnerVerificationStatus;
import com.relieflink.backend.entity.ResourceOffer;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.UnprocessableEntityException;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.DispatchTaskRepository;
import com.relieflink.backend.repository.ResourceOfferRepository;
import com.relieflink.backend.security.SecurityUtils;

@ExtendWith(MockitoExtension.class)
class AllocationWorkflowServiceTest {

    @Mock AllocationRepository allocationRepository;
    @Mock AidNeedRepository aidNeedRepository;
    @Mock ResourceOfferRepository offerRepository;
    @Mock DispatchTaskRepository dispatchTaskRepository;
    @Mock SecurityUtils securityUtils;
    @Mock AuditTrailService auditTrailService;

    private AllocationWorkflowService service;
    private User coordinator;
    private AidNeed need;
    private ResourceOffer offer;

    @BeforeEach
    void setUp() {
        service = new AllocationWorkflowService(
                allocationRepository, aidNeedRepository, offerRepository,
                dispatchTaskRepository, securityUtils, auditTrailService);

        coordinator = new User();
        coordinator.setUserId(1L);
        coordinator.setFullName("Coordinator");
        coordinator.setRole(Role.COORDINATOR);

        PartnerOrganization partner = new PartnerOrganization();
        partner.setPartnerId(10L);
        partner.setOrganizationName("Relief NGO");
        partner.setVerificationStatus(PartnerVerificationStatus.VERIFIED);

        offer = new ResourceOffer();
        offer.setOfferId(100L);
        offer.setPartner(partner);
        offer.setCategory("Water");
        offer.setUnit("liters");
        offer.setAvailableQuantity(100);
        offer.setAvailabilityEnd(LocalDate.now().plusDays(7));
        offer.setStatus(OfferStatus.ACTIVE);

        need = new AidNeed();
        need.setNeedId(200L);
        need.setCategory("Water");
        need.setUnit("liters");
        need.setQuantity(80);
        need.setArea("Zone A");
        need.setStatus(AidNeedStatus.VERIFIED);

        when(securityUtils.getCurrentUser()).thenReturn(coordinator);
    }

    @Test
    void partialAllocationSucceedsAndAudits() {
        when(offerRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(offer));
        when(aidNeedRepository.findByIdForUpdate(200L)).thenReturn(Optional.of(need));
        when(allocationRepository.sumActiveAllocatedQuantityByOfferId(100L, AllocationStatus.cancelled))
                .thenReturn(40L);
        when(allocationRepository.sumActiveAllocatedQuantityByNeedId(200L, AllocationStatus.cancelled))
                .thenReturn(0L);
        when(allocationRepository.save(any(Allocation.class))).thenAnswer(inv -> {
            Allocation a = inv.getArgument(0);
            a.setAllocationId(500L);
            return a;
        });
        when(dispatchTaskRepository.sumActiveAssignedQuantityByAllocationId(
                500L, DispatchStatus.declined, DispatchStatus.cancelled)).thenReturn(0L);

        AllocationResponse res = service.createAllocation(200L, new AllocationCreateRequest(200L, 100L, 60));

        assertEquals(500L, res.allocationId());
        assertEquals(60, res.allocatedQuantity());
        assertEquals(AllocationStatus.allocated, res.status());
        verify(auditTrailService).record(eq(coordinator), eq("ALLOCATION"), eq(500L),
                eq("ALLOCATION_CREATED"), anyString());
    }

    @Test
    void overAllocationBeyondOfferBalanceThrowsConflict() {
        when(offerRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(offer));
        when(aidNeedRepository.findByIdForUpdate(200L)).thenReturn(Optional.of(need));
        when(allocationRepository.sumActiveAllocatedQuantityByOfferId(100L, AllocationStatus.cancelled))
                .thenReturn(70L);

        assertThrows(ConflictException.class,
                () -> service.createAllocation(200L, new AllocationCreateRequest(200L, 100L, 40)));
        verify(allocationRepository, never()).save(any());
    }

    @Test
    void categoryMismatchThrowsUnprocessableEntity() {
        offer.setCategory("Blankets");
        when(offerRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(offer));
        when(aidNeedRepository.findByIdForUpdate(200L)).thenReturn(Optional.of(need));

        assertThrows(UnprocessableEntityException.class,
                () -> service.createAllocation(200L, new AllocationCreateRequest(200L, 100L, 10)));
    }
}
