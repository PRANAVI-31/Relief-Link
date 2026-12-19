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

import com.relieflink.backend.dto.allocation.AllocationCreateRequest;
import com.relieflink.backend.dto.allocation.AllocationResponse;
import com.relieflink.backend.dto.allocation.AllocationStatusUpdateRequest;
import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.service.workflow.AllocationWorkflowService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/allocations")
public class AllocationController {

    private final AllocationWorkflowService allocationService;

    public AllocationController(AllocationWorkflowService allocationService) {
        this.allocationService = allocationService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<PageResponse<AllocationResponse>> listAllocations(
            @RequestParam(required = false) AllocationStatus status,
            @RequestParam(required = false) Long needId,
            @RequestParam(required = false) Long offerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "allocationId");
        return ResponseEntity.ok(allocationService.listAllocations(status, needId, offerId, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<AllocationResponse> getAllocationById(@PathVariable Long id) {
        return ResponseEntity.ok(allocationService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<AllocationResponse> createAllocation(
            @Valid @RequestBody AllocationCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(allocationService.createAllocation(request.needId(), request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<AllocationResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody AllocationStatusUpdateRequest request) {
        return ResponseEntity.ok(allocationService.updateStatus(id, request));
    }
}
