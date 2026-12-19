package com.relieflink.backend.service.workflow;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.relieflink.backend.dto.audit.AuditEventResponse;
import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.entity.AuditEvent;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.repository.AuditEventRepository;

import jakarta.persistence.criteria.Predicate;
import jakarta.servlet.http.HttpServletRequest;

@Service
public class AuditTrailService {

    private final AuditEventRepository auditEventRepository;
    private final boolean trustForwardedHeaders;

    public AuditTrailService(
            AuditEventRepository auditEventRepository,
            @Value("${relieflink.trust-forwarded-headers:false}") boolean trustForwardedHeaders) {
        this.auditEventRepository = auditEventRepository;
        this.trustForwardedHeaders = trustForwardedHeaders;
    }

    @Transactional
    public AuditEvent record(User actor, String entityType, Long entityId, String action, String description) {
        AuditEvent event = new AuditEvent();
        event.setActor(actor);
        event.setEntityType(entityType);
        event.setEntityId(entityId);
        event.setAction(action);
        event.setDescription(description);
        event.setIpAddress(resolveClientIp());
        return auditEventRepository.save(event);
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditEventResponse> listEvents(
            String entityType,
            Long entityId,
            Long actorId,
            String action,
            LocalDateTime from,
            LocalDateTime to,
            Pageable pageable) {

        Specification<AuditEvent> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (entityType != null && !entityType.isBlank()) {
                predicates.add(cb.equal(cb.upper(root.get("entityType")), entityType.trim().toUpperCase()));
            }
            if (entityId != null) {
                predicates.add(cb.equal(root.get("entityId"), entityId));
            }
            if (actorId != null) {
                predicates.add(cb.equal(root.get("actor").get("userId"), actorId));
            }
            if (action != null && !action.isBlank()) {
                predicates.add(cb.like(cb.upper(root.get("action")), "%" + action.trim().toUpperCase() + "%"));
            }
            if (from != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), from));
            }
            if (to != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), to));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<AuditEvent> page = auditEventRepository.findAll(spec, pageable);
        return PageResponse.from(page, AuditEventResponse::from);
    }

    @Transactional(readOnly = true)
    public AuditEventResponse getById(Long auditId) {
        AuditEvent event = auditEventRepository.findById(auditId)
                .orElseThrow(() -> new ResourceNotFoundException("Audit event not found with ID: " + auditId));
        return AuditEventResponse.from(event);
    }

    private String resolveClientIp() {
        try {
            ServletRequestAttributes attrs =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs == null) {
                return null;
            }
            HttpServletRequest req = attrs.getRequest();
            if (trustForwardedHeaders) {
                String forwarded = req.getHeader("X-Forwarded-For");
                if (forwarded != null && !forwarded.isBlank()) {
                    String first = forwarded.split(",")[0].trim();
                    return first.length() > 45 ? first.substring(0, 45) : first;
                }
            }
            String remote = req.getRemoteAddr();
            return remote != null && remote.length() > 45 ? remote.substring(0, 45) : remote;
        } catch (Exception ignored) {
            return null;
        }
    }
}
