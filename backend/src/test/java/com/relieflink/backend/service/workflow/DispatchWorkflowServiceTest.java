package com.relieflink.backend.service.workflow;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.relieflink.backend.dto.dispatch.DispatchStatusUpdateRequest;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.DispatchTask;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.entity.VolunteerProfile;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.DeliveryProofRepository;
import com.relieflink.backend.repository.DispatchTaskRepository;
import com.relieflink.backend.repository.VolunteerProfileRepository;
import com.relieflink.backend.security.SecurityUtils;

@ExtendWith(MockitoExtension.class)
class DispatchWorkflowServiceTest {

    @Mock DispatchTaskRepository dispatchRepository;
    @Mock AllocationRepository allocationRepository;
    @Mock VolunteerProfileRepository volunteerRepository;
    @Mock DeliveryProofRepository proofRepository;
    @Mock DeliveryProofWorkflowService proofWorkflowService;
    @Mock SecurityUtils securityUtils;
    @Mock AuditTrailService auditTrailService;

    @Test
    void invalidStateTransitionPendingToDeliveredIsRejected() {
        DispatchWorkflowService service = new DispatchWorkflowService(
                dispatchRepository, allocationRepository, volunteerRepository,
                proofRepository, proofWorkflowService, securityUtils, auditTrailService, 24);

        User volUser = new User();
        volUser.setUserId(5L);
        volUser.setRole(Role.VOLUNTEER);
        VolunteerProfile vp = new VolunteerProfile();
        vp.setUser(volUser);

        DispatchTask task = new DispatchTask();
        task.setDispatchId(99L);
        task.setVolunteer(vp);
        task.setStatus(DispatchStatus.pending);

        when(securityUtils.getCurrentUser()).thenReturn(volUser);
        when(securityUtils.hasRole(Role.COORDINATOR)).thenReturn(false);
        when(dispatchRepository.findByIdForUpdate(99L)).thenReturn(Optional.of(task));

        assertThrows(ConflictException.class,
                () -> service.updateStatus(99L, new DispatchStatusUpdateRequest(DispatchStatus.delivered, null)));
    }

    @Test
    void unassignedVolunteerCannotUpdateOtherVolunteersTask() {
        DispatchWorkflowService service = new DispatchWorkflowService(
                dispatchRepository, allocationRepository, volunteerRepository,
                proofRepository, proofWorkflowService, securityUtils, auditTrailService, 24);

        User assignedUser = new User();
        assignedUser.setUserId(5L);
        VolunteerProfile vp = new VolunteerProfile();
        vp.setUser(assignedUser);

        User otherVolunteer = new User();
        otherVolunteer.setUserId(999L);
        otherVolunteer.setRole(Role.VOLUNTEER);

        DispatchTask task = new DispatchTask();
        task.setDispatchId(100L);
        task.setVolunteer(vp);
        task.setStatus(DispatchStatus.pending);

        when(securityUtils.getCurrentUser()).thenReturn(otherVolunteer);
        when(securityUtils.hasRole(Role.COORDINATOR)).thenReturn(false);
        when(dispatchRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(task));

        assertThrows(ForbiddenException.class,
                () -> service.updateStatus(100L, new DispatchStatusUpdateRequest(DispatchStatus.accepted, null)));
    }

    @Test
    void javascriptProofUrlIsRejected() {
        DispatchWorkflowService service = new DispatchWorkflowService(
                dispatchRepository, allocationRepository, volunteerRepository,
                proofRepository, proofWorkflowService, securityUtils, auditTrailService, 24);

        assertThrows(com.relieflink.backend.exception.BadRequestException.class,
                () -> service.confirmDelivery(1L,
                        new com.relieflink.backend.dto.dispatch.DeliveryConfirmRequest("javascript:alert(1)", null)));
    }
}
