package com.relieflink.backend.controller;

import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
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
import com.relieflink.backend.dto.coordinator.CoordinatorApplicationResponse;
import com.relieflink.backend.dto.coordinator.CoordinatorApplicationReviewRequest;
import com.relieflink.backend.dto.coordinator.CoordinatorRegionRequest;
import com.relieflink.backend.entity.CoordinatorVerificationStatus;
import com.relieflink.backend.service.workflow.CoordinatorWorkflowService;
import com.relieflink.backend.service.workflow.DocumentStorageService;

import jakarta.validation.Valid;

@RestController
@RequestMapping({"/api/coordinators/applications", "/api/coordinator-applications"})
public class CoordinatorApplicationController {

    private final CoordinatorWorkflowService coordinatorService;

    public CoordinatorApplicationController(CoordinatorWorkflowService coordinatorService) {
        this.coordinatorService = coordinatorService;
    }

    @PostMapping
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<CoordinatorApplicationResponse> submitApplication() {
        return ResponseEntity.status(HttpStatus.CREATED).body(coordinatorService.submitApplication());
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<CoordinatorApplicationResponse> getMyApplication() {
        return ResponseEntity.ok(coordinatorService.getMyApplication());
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PageResponse<CoordinatorApplicationResponse>> listApplications(
            @RequestParam(required = false) CoordinatorVerificationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "applicationId");
        return ResponseEntity.ok(coordinatorService.listApplications(status, pageable));
    }

    @PostMapping("/{id}/review")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CoordinatorApplicationResponse> reviewApplication(
            @PathVariable Long id,
            @Valid @RequestBody CoordinatorApplicationReviewRequest request) {
        return ResponseEntity.ok(coordinatorService.reviewApplication(id, request));
    }

    @PatchMapping("/{id}/region")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CoordinatorApplicationResponse> assignRegion(
            @PathVariable Long id,
            @Valid @RequestBody CoordinatorRegionRequest request) {
        return ResponseEntity.ok(coordinatorService.assignRegion(id, request));
    }

    @GetMapping("/{id}/document/download")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Resource> downloadDocument(@PathVariable Long id) {
        DocumentStorageService.DownloadedFile doc = coordinatorService.downloadApplicationDocument(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.downloadName() + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.parseMediaType(doc.contentType()))
                .body(doc.resource());
    }
}
