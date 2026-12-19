package com.relieflink.backend.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.common.SafetyNoticeResponse;
import com.relieflink.backend.dto.submission.PublicNeedSummaryResponse;
import com.relieflink.backend.service.workflow.PublicNeedSubmissionWorkflowService;

@RestController
@RequestMapping("/api")
public class PublicInfoController {

    private final PublicNeedSubmissionWorkflowService submissionService;

    public PublicInfoController(PublicNeedSubmissionWorkflowService submissionService) {
        this.submissionService = submissionService;
    }

    @GetMapping({"/health", "/public/health"})
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "application", "Relief-Link"
        ));
    }

    @GetMapping("/public/info")
    public ResponseEntity<Map<String, Object>> info() {
        return ResponseEntity.ok(Map.of(
                "application", "ReliefLink – Disaster Resource Coordination",
                "safetyNotice", SafetyNoticeResponse.defaultNotice()
        ));
    }

    @GetMapping("/public/needs/summary")
    public ResponseEntity<PublicNeedSummaryResponse> getAggregatedNeedsSummary(
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(submissionService.getPublicSummary(area, category));
    }
}
