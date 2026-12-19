package com.relieflink.backend.controller;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.partner.PartnerCreateRequest;
import com.relieflink.backend.dto.partner.PartnerDocumentRequest;
import com.relieflink.backend.dto.partner.PartnerDocumentResponse;
import com.relieflink.backend.dto.partner.PartnerResponse;
import com.relieflink.backend.dto.partner.PartnerReviewRequest;
import com.relieflink.backend.dto.partner.PartnerReviewResponse;
import com.relieflink.backend.dto.partner.PartnerUpdateRequest;
import com.relieflink.backend.entity.OrganizationType;
import com.relieflink.backend.entity.PartnerDocumentType;
import com.relieflink.backend.entity.PartnerVerificationStatus;
import com.relieflink.backend.service.workflow.PartnerWorkflowService;

import jakarta.validation.Valid;

@RestController
@RequestMapping({"/api/partners", "/api/partner-organizations"})
public class PartnerOrganizationController {

    private final PartnerWorkflowService partnerService;

    public PartnerOrganizationController(PartnerWorkflowService partnerService) {
        this.partnerService = partnerService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PARTNER', 'ADMIN')")
    public ResponseEntity<PartnerResponse> registerPartner(
            @Valid @RequestBody PartnerCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(partnerService.registerPartner(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'COORDINATOR')")
    public ResponseEntity<PageResponse<PartnerResponse>> listPartners(
            @RequestParam(required = false) PartnerVerificationStatus status,
            @RequestParam(required = false) OrganizationType type,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PaginationSupport.pageable(page, size, "partnerId");
        return ResponseEntity.ok(partnerService.listPartners(status, type, city, q, pageable));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('PARTNER')")
    public ResponseEntity<PartnerResponse> getMyPartner() {
        return ResponseEntity.ok(partnerService.getMyPartner());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PartnerResponse> getPartnerById(@PathVariable Long id) {
        return ResponseEntity.ok(partnerService.getById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('PARTNER', 'ADMIN')")
    public ResponseEntity<PartnerResponse> updatePartner(
            @PathVariable Long id,
            @Valid @RequestBody PartnerUpdateRequest request) {
        return ResponseEntity.ok(partnerService.updatePartner(id, request));
    }

    @PostMapping("/{id}/review")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PartnerResponse> reviewPartner(
            @PathVariable Long id,
            @Valid @RequestBody PartnerReviewRequest request) {
        return ResponseEntity.ok(partnerService.reviewPartner(id, request));
    }

    @GetMapping("/{id}/reviews")
    public ResponseEntity<List<PartnerReviewResponse>> listReviews(@PathVariable Long id) {
        return ResponseEntity.ok(partnerService.listReviews(id));
    }

    @GetMapping("/{id}/documents")
    public ResponseEntity<List<PartnerDocumentResponse>> listDocuments(@PathVariable Long id) {
        return ResponseEntity.ok(partnerService.listDocuments(id));
    }

    @PostMapping("/{id}/documents")
    @PreAuthorize("hasAnyRole('PARTNER', 'ADMIN')")
    public ResponseEntity<PartnerDocumentResponse> addDocumentMetadata(
            @PathVariable Long id,
            @Valid @RequestBody PartnerDocumentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(partnerService.addDocumentMetadata(id, request));
    }

    @PostMapping(value = "/{id}/documents/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('PARTNER', 'ADMIN')")
    public ResponseEntity<PartnerDocumentResponse> uploadDocument(
            @PathVariable Long id,
            @RequestParam PartnerDocumentType documentType,
            @RequestParam(required = false) String documentName,
            @RequestParam(required = false) String documentNumber,
            @RequestParam(required = false) String issuingAuthority,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(partnerService.uploadDocument(
                        id, documentType, documentName, documentNumber, issuingAuthority, file));
    }

    @GetMapping("/{id}/documents/{documentId}/download")
    @PreAuthorize("hasAnyRole('PARTNER', 'ADMIN')")
    public ResponseEntity<Resource> downloadDocument(
            @PathVariable Long id,
            @PathVariable Long documentId) {
        PartnerWorkflowService.DownloadedDocument doc = partnerService.downloadDocument(id, documentId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.filename() + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.parseMediaType(doc.contentType()))
                .body(doc.resource());
    }
}
