package com.relieflink.backend.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.dispatch.DeliveryConfirmRequest;
import com.relieflink.backend.dto.dispatch.DispatchCreateRequest;
import com.relieflink.backend.dto.dispatch.DispatchResponse;
import com.relieflink.backend.dto.dispatch.DispatchStatusUpdateRequest;
import com.relieflink.backend.dto.proof.DeliveryProofResponse;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.service.workflow.DispatchWorkflowService;

import jakarta.validation.Valid;

@RestController
@RequestMapping({"/api/dispatches", "/api/dispatch-tasks"})
public class DispatchTaskController {

    private final DispatchWorkflowService dispatchService;

    public DispatchTaskController(DispatchWorkflowService dispatchService) {
        this.dispatchService = dispatchService;
    }

    @PostMapping
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<DispatchResponse> createDispatch(
            @Valid @RequestBody DispatchCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(dispatchService.createDispatch(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN', 'VOLUNTEER')")
    public ResponseEntity<PageResponse<DispatchResponse>> listDispatches(
            @RequestParam(required = false) DispatchStatus status,
            @RequestParam(required = false) Long volunteerUserId,
            @RequestParam(required = false) Long allocationId,
            @RequestParam(required = false) Boolean overdue,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "dispatchId");
        return ResponseEntity.ok(dispatchService.listDispatches(status, volunteerUserId, allocationId, overdue, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN', 'VOLUNTEER')")
    public ResponseEntity<DispatchResponse> getDispatchById(@PathVariable Long id) {
        return ResponseEntity.ok(dispatchService.getById(id));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'VOLUNTEER')")
    public ResponseEntity<DispatchResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody DispatchStatusUpdateRequest request) {
        return ResponseEntity.ok(dispatchService.updateStatus(id, request));
    }

    @PostMapping("/{id}/confirm-delivery")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'VOLUNTEER')")
    public ResponseEntity<DeliveryProofResponse> confirmDelivery(
            @PathVariable Long id,
            @Valid @RequestBody DeliveryConfirmRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(dispatchService.confirmDelivery(id, request));
    }
}
