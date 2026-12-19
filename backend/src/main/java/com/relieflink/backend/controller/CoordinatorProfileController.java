package com.relieflink.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.coordinator.CoordinatorProfileRequest;
import com.relieflink.backend.dto.coordinator.CoordinatorProfileResponse;
import com.relieflink.backend.service.workflow.CoordinatorWorkflowService;

import jakarta.validation.Valid;

@RestController
@RequestMapping({"/api/coordinators/profile", "/api/coordinator-profiles"})
public class CoordinatorProfileController {

    private final CoordinatorWorkflowService coordinatorService;

    public CoordinatorProfileController(CoordinatorWorkflowService coordinatorService) {
        this.coordinatorService = coordinatorService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<CoordinatorProfileResponse> getMyProfile() {
        return ResponseEntity.ok(coordinatorService.getMyProfile());
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<CoordinatorProfileResponse> upsertMyProfile(
            @Valid @RequestBody CoordinatorProfileRequest request) {
        return ResponseEntity.ok(coordinatorService.upsertMyProfile(request));
    }
}
