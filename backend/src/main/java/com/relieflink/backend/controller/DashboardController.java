package com.relieflink.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.report.RoleDashboardResponse;
import com.relieflink.backend.dto.report.SituationDashboardResponse;
import com.relieflink.backend.service.workflow.ReportAndDashboardService;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final ReportAndDashboardService reportService;

    public DashboardController(ReportAndDashboardService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/situation")
    @PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
    public ResponseEntity<SituationDashboardResponse> getSituationDashboard() {
        return ResponseEntity.ok(reportService.getSituationDashboard());
    }

    @GetMapping("/me")
    public ResponseEntity<RoleDashboardResponse> getMyRoleDashboard() {
        return ResponseEntity.ok(reportService.getMyRoleDashboard());
    }
}
