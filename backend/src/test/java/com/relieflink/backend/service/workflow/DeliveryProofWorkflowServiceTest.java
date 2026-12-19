package com.relieflink.backend.service.workflow;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.Allocation;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.entity.DeliveryProofStatus;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.DispatchTask;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.DeliveryProofRepository;
import com.relieflink.backend.repository.DispatchTaskRepository;
import com.relieflink.backend.security.SecurityUtils;

@ExtendWith(MockitoExtension.class)
class DeliveryProofWorkflowServiceTest {

    @Mock DeliveryProofRepository proofRepository;
    @Mock DispatchTaskRepository dispatchRepository;
    @Mock AllocationRepository allocationRepository;
    @Mock AidNeedRepository aidNeedRepository;
    @Mock SecurityUtils securityUtils;
    @Mock AuditTrailService auditTrailService;

    @Test
    void partialVerifiedDeliveryDoesNotMarkNeedFulfilled() {
        DeliveryProofWorkflowService service = new DeliveryProofWorkflowService(
                proofRepository, dispatchRepository, allocationRepository,
                aidNeedRepository, securityUtils, auditTrailService);

        User reviewer = new User();
        reviewer.setUserId(1L);
        reviewer.setRole(Role.COORDINATOR);

        AidNeed need = new AidNeed();
        need.setNeedId(10L);
        need.setQuantity(100);
        need.setUnit("kits");
        need.setStatus(AidNeedStatus.VERIFIED);

        Allocation allocation = new Allocation();
        allocation.setAllocationId(20L);
        allocation.setNeed(need);
        allocation.setAllocatedQuantity(40);
        allocation.setStatus(AllocationStatus.allocated);

        DispatchTask task = new DispatchTask();
        task.setDispatchId(30L);
        task.setAllocation(allocation);

        when(allocationRepository.findByIdForUpdate(20L)).thenReturn(Optional.of(allocation));
        when(aidNeedRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(need));
        when(dispatchRepository.sumVerifiedDeliveredQuantityByAllocationId(
                20L, DispatchStatus.delivered, DeliveryProofStatus.verified)).thenReturn(40L);
        when(dispatchRepository.sumVerifiedDeliveredQuantityByNeedId(
                10L, DispatchStatus.delivered, DeliveryProofStatus.verified)).thenReturn(40L);

        service.evaluateFulfilmentAfterVerification(task, reviewer);

        assertEquals(AllocationStatus.completed, allocation.getStatus());
        assertEquals(AidNeedStatus.VERIFIED, need.getStatus());
        verify(allocationRepository).save(allocation);
        verify(aidNeedRepository, never()).save(any(AidNeed.class));
    }

    @Test
    void fullVerifiedDeliveryMarksNeedFulfilled() {
        DeliveryProofWorkflowService service = new DeliveryProofWorkflowService(
                proofRepository, dispatchRepository, allocationRepository,
                aidNeedRepository, securityUtils, auditTrailService);

        User reviewer = new User();
        reviewer.setUserId(1L);
        reviewer.setRole(Role.COORDINATOR);

        AidNeed need = new AidNeed();
        need.setNeedId(10L);
        need.setQuantity(100);
        need.setUnit("kits");
        need.setStatus(AidNeedStatus.VERIFIED);

        Allocation allocation = new Allocation();
        allocation.setAllocationId(20L);
        allocation.setNeed(need);
        allocation.setAllocatedQuantity(60);
        allocation.setStatus(AllocationStatus.allocated);

        DispatchTask task = new DispatchTask();
        task.setDispatchId(31L);
        task.setAllocation(allocation);

        when(allocationRepository.findByIdForUpdate(20L)).thenReturn(Optional.of(allocation));
        when(aidNeedRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(need));
        when(dispatchRepository.sumVerifiedDeliveredQuantityByAllocationId(
                20L, DispatchStatus.delivered, DeliveryProofStatus.verified)).thenReturn(60L);
        when(dispatchRepository.sumVerifiedDeliveredQuantityByNeedId(
                10L, DispatchStatus.delivered, DeliveryProofStatus.verified)).thenReturn(100L);

        service.evaluateFulfilmentAfterVerification(task, reviewer);

        assertEquals(AllocationStatus.completed, allocation.getStatus());
        assertEquals(AidNeedStatus.FULFILLED, need.getStatus());
        verify(aidNeedRepository).save(need);
    }
}
