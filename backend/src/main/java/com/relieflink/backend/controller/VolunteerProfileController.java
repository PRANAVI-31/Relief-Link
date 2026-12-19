package com.relieflink.backend.controller;

import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.volunteer.VolunteerActivityResponse;
import com.relieflink.backend.dto.volunteer.VolunteerAvailabilityRequest;
import com.relieflink.backend.dto.volunteer.VolunteerProfileRequest;
import com.relieflink.backend.dto.volunteer.VolunteerProfileResponse;
import com.relieflink.backend.entity.VolunteerAvailabilityStatus;
import com.relieflink.backend.service.workflow.DocumentStorageService;
import com.relieflink.backend.service.workflow.VolunteerWorkflowService;

import jakarta.validation.Valid;

@RestController
@RequestMapping({"/api/volunteers", "/api/volunteer-profiles"})
public class VolunteerProfileController {

    private final VolunteerWorkflowService volunteerService;

    public VolunteerProfileController(VolunteerWorkflowService volunteerService) {
        this.volunteerService = volunteerService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<VolunteerProfileResponse> getMyProfile() {
        return ResponseEntity.ok(volunteerService.getMyProfile());
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<VolunteerProfileResponse> upsertMyProfile(
            @Valid @RequestBody VolunteerProfileRequest request) {
        return ResponseEntity.ok(volunteerService.upsertMyProfile(request));
    }

    @PatchMapping("/me/availability")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<VolunteerProfileResponse> updateMyAvailability(
            @Valid @RequestBody VolunteerAvailabilityRequest request) {
        return ResponseEntity.ok(volunteerService.updateMyAvailability(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<PageResponse<VolunteerProfileResponse>> listVolunteers(
            @RequestParam(required = false) VolunteerAvailabilityStatus availabilityStatus,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "profileId");
        return ResponseEntity.ok(volunteerService.listVolunteers(availabilityStatus, city, q, pageable));
    }

    @GetMapping("/{userId}/activity")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<VolunteerActivityResponse> getVolunteerActivity(@PathVariable Long userId) {
        return ResponseEntity.ok(volunteerService.getVolunteerActivity(userId));
    }

    @GetMapping("/{userId}/document/download")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Resource> downloadVerificationDocument(@PathVariable Long userId) {
        DocumentStorageService.DownloadedFile doc = volunteerService.downloadVerificationDocument(userId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.downloadName() + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.parseMediaType(doc.contentType()))
                .body(doc.resource());
    }
}
