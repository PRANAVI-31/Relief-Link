package com.relieflink.backend.controller;

import java.util.Map;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.common.SafetyNoticeResponse;
import com.relieflink.backend.dto.submission.PublicNeedSubmissionRequest;
import com.relieflink.backend.dto.submission.PublicNeedSubmissionResponse;
import com.relieflink.backend.dto.submission.PublicNeedSubmissionReviewRequest;
import com.relieflink.backend.entity.NeedUrgency;
import com.relieflink.backend.entity.SubmissionStatus;
import com.relieflink.backend.service.workflow.PublicNeedSubmissionWorkflowService;

import jakarta.validation.Valid;

@RestController
@RequestMapping({"/api/public/need-submissions", "/api/public-need-submissions"})
public class PublicNeedSubmissionController {

    private final PublicNeedSubmissionWorkflowService submissionService;

    public PublicNeedSubmissionController(PublicNeedSubmissionWorkflowService submissionService) {
        this.submissionService = submissionService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> submit(
            @Valid @RequestBody PublicNeedSubmissionRequest request) {
        PublicNeedSubmissionResponse created = submissionService.submit(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "id", created.submissionId(),
                "status", created.status().name(),
                "message", "Public need submission received and queued for coordinator review",
                "safetyNotice", SafetyNoticeResponse.defaultNotice()
        ));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<PageResponse<PublicNeedSubmissionResponse>> listSubmissions(
            @RequestParam(required = false) SubmissionStatus status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) NeedUrgency urgency,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "submissionId");
        return ResponseEntity.ok(submissionService.listSubmissions(status, category, area, urgency, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<PublicNeedSubmissionResponse> getSubmissionById(@PathVariable Long id) {
        return ResponseEntity.ok(submissionService.getById(id));
    }

    @PostMapping("/{id}/review")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<PublicNeedSubmissionResponse> reviewSubmission(
            @PathVariable Long id,
            @Valid @RequestBody PublicNeedSubmissionReviewRequest request) {
        return ResponseEntity.ok(submissionService.reviewSubmission(id, request));
    }
}
