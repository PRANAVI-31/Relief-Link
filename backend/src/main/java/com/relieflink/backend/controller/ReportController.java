package com.relieflink.backend.controller;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.report.FulfilmentReportResponse;
import com.relieflink.backend.service.workflow.ReportAndDashboardService;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasAnyRole('COORDINATOR', 'ADMIN')")
public class ReportController {

    private final ReportAndDashboardService reportService;

    public ReportController(ReportAndDashboardService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/fulfilment")
    public ResponseEntity<FulfilmentReportResponse> getFulfilmentReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(reportService.getFulfilmentReport(fromDate, toDate, area, category));
    }

    @GetMapping(value = "/fulfilment/export", produces = "text/csv")
    public ResponseEntity<byte[]> exportFulfilmentCsv(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String category) {
        String csv = reportService.exportFulfilmentCsv(fromDate, toDate, area, category);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"relieflink-fulfilment-report.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }
}
