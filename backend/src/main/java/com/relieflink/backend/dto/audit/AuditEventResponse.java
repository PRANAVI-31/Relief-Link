package com.relieflink.backend.dto.audit;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.AuditEvent;

public record AuditEventResponse(
        Long auditId,
        Long actorId,
        String actorName,
        String actorRole,
        String entityType,
        Long entityId,
        String action,
        String description,
        String ipAddress,
        LocalDateTime createdAt
) {
    public static AuditEventResponse from(AuditEvent e) {
        return new AuditEventResponse(
                e.getAuditId(),
                e.getActor() != null ? e.getActor().getUserId() : null,
                e.getActor() != null ? e.getActor().getFullName() : null,
                e.getActor() != null && e.getActor().getRole() != null ? e.getActor().getRole().name() : null,
                e.getEntityType(),
                e.getEntityId(),
                e.getAction(),
                e.getDescription(),
                e.getIpAddress(),
                e.getCreatedAt()
        );
    }
}
