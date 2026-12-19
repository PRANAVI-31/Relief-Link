package com.relieflink.backend.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.allocation.AllocationCreateRequest;
import com.relieflink.backend.dto.allocation.AllocationResponse;
import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.need.AidNeedCreateRequest;
import com.relieflink.backend.dto.need.AidNeedResponse;
import com.relieflink.backend.dto.need.AidNeedUpdateRequest;
import com.relieflink.backend.entity.NeedUrgency;
import com.relieflink.backend.service.workflow.AidNeedWorkflowService;
import com.relieflink.backend.service.workflow.AllocationWorkflowService;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping({"/api/needs", "/api/aid-needs"})
public class AidNeedController {

    private final AidNeedWorkflowService needService;
    private final AllocationWorkflowService allocationService;

    public AidNeedController(
            AidNeedWorkflowService needService,
            AllocationWorkflowService allocationService) {
        this.needService = needService;
        this.allocationService = allocationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<AidNeedResponse> createNeed(@Valid @RequestBody AidNeedCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(needService.createNeed(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN', 'PARTNER')")
    public ResponseEntity<PageResponse<AidNeedResponse>> listNeeds(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) NeedUrgency urgency,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "needId");
        return ResponseEntity.ok(needService.listNeeds(status, area, category, urgency, q, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN', 'PARTNER')")
    public ResponseEntity<AidNeedResponse> getNeedById(@PathVariable Long id) {
        return ResponseEntity.ok(needService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<AidNeedResponse> updateNeed(
            @PathVariable Long id,
            @Valid @RequestBody AidNeedUpdateRequest request) {
        return ResponseEntity.ok(needService.updateNeed(id, request));
    }

    @PostMapping("/{id}/verify")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<AidNeedResponse> verifyNeed(@PathVariable Long id) {
        return ResponseEntity.ok(needService.verifyNeed(id));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<AidNeedResponse> cancelNeed(@PathVariable Long id) {
        return ResponseEntity.ok(needService.cancelNeed(id));
    }

    @GetMapping("/{id}/allocations")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<List<AllocationResponse>> listAllocationsForNeed(@PathVariable Long id) {
        return ResponseEntity.ok(allocationService.listByNeed(id));
    }

    @PostMapping("/{id}/allocations")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<AllocationResponse> allocateToNeed(
            @PathVariable Long id,
            @Valid @RequestBody AllocationCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(allocationService.createAllocation(id, request));
    }
}
