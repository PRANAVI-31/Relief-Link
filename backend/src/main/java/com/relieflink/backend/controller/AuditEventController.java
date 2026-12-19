package com.relieflink.backend.controller;

import java.time.LocalDateTime;

import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.audit.AuditEventResponse;
import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.service.workflow.AuditTrailService;

/**
 * Immutable audit trail endpoint (read-only). Audit events are created strictly server-side.
 */
@RestController
@RequestMapping("/api/audit-events")
@PreAuthorize("hasAnyRole('ADMIN', 'COORDINATOR')")
public class AuditEventController {

    private final AuditTrailService auditTrailService;

    public AuditEventController(AuditTrailService auditTrailService) {
        this.auditTrailService = auditTrailService;
    }

    @GetMapping
    public ResponseEntity<PageResponse<AuditEventResponse>> listAuditEvents(
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) Long entityId,
            @RequestParam(required = false) Long actorId,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "auditId");
        return ResponseEntity.ok(auditTrailService.listEvents(entityType, entityId, actorId, action, from, to, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuditEventResponse> getAuditEventById(@PathVariable Long id) {
        return ResponseEntity.ok(auditTrailService.getById(id));
    }
}
