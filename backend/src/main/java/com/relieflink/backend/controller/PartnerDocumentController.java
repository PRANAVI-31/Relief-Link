package com.relieflink.backend.controller;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.relieflink.backend.dto.partner.PartnerDocumentResponse;
import com.relieflink.backend.service.workflow.PartnerWorkflowService;

/**
 * Legacy-path read access to partner documents. Upload/create via /api/partners/{id}/documents.
 */
@RestController
@RequestMapping("/api/partner-documents")
@PreAuthorize("hasAnyRole('ADMIN', 'PARTNER')")
public class PartnerDocumentController {

    private final PartnerWorkflowService partnerService;

    public PartnerDocumentController(PartnerWorkflowService partnerService) {
        this.partnerService = partnerService;
    }

    @GetMapping("/partner/{partnerId}")
    public ResponseEntity<List<PartnerDocumentResponse>> listByPartner(@PathVariable Long partnerId) {
        return ResponseEntity.ok(partnerService.listDocuments(partnerId));
    }

    @GetMapping("/partner/{partnerId}/{documentId}/download")
    public ResponseEntity<Resource> downloadDocument(
            @PathVariable Long partnerId,
            @PathVariable Long documentId) {
        PartnerWorkflowService.DownloadedDocument doc = partnerService.downloadDocument(partnerId, documentId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.filename() + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.parseMediaType(doc.contentType()))
                .body(doc.resource());
    }
}
