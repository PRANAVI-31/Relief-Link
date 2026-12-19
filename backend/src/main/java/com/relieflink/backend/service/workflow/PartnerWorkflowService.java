package com.relieflink.backend.service.workflow;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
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
import com.relieflink.backend.entity.PartnerDocument;
import com.relieflink.backend.entity.PartnerDocumentType;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.PartnerVerificationReview;
import com.relieflink.backend.entity.PartnerVerificationStatus;
import com.relieflink.backend.entity.ReviewAction;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.repository.PartnerDocumentRepository;
import com.relieflink.backend.repository.PartnerOrganizationRepository;
import com.relieflink.backend.repository.PartnerVerificationReviewRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class PartnerWorkflowService {

    private static final long MAX_FILE_SIZE_BYTES = 5L * 1024L * 1024L;
    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "application/pdf", "image/png", "image/jpeg");

    private final PartnerOrganizationRepository partnerRepository;
    private final PartnerVerificationReviewRepository reviewRepository;
    private final PartnerDocumentRepository documentRepository;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;
    private final Path uploadDir;

    public PartnerWorkflowService(
            PartnerOrganizationRepository partnerRepository,
            PartnerVerificationReviewRepository reviewRepository,
            PartnerDocumentRepository documentRepository,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService,
            @Value("${relieflink.uploads.dir:./uploads/partner-documents}") String uploadDir) {
        this.partnerRepository = partnerRepository;
        this.reviewRepository = reviewRepository;
        this.documentRepository = documentRepository;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Transactional
    public PartnerResponse registerPartner(PartnerCreateRequest req) {
        User owner = securityUtils.getCurrentUser();
        if (partnerRepository.existsByOwner_UserId(owner.getUserId())) {
            throw new ConflictException("You already have a registered partner organization");
        }
        validateDates(req.registrationDate(), req.registrationExpiryDate());

        PartnerOrganization org = new PartnerOrganization();
        org.setApplicationNumber(generateApplicationNumber());
        org.setOwner(owner);
        org.setOrganizationName(req.organizationName().trim());
        org.setOrganizationType(req.organizationType());
        org.setOrganizationDescription(req.organizationDescription());
        org.setContactPersonName(req.contactPersonName().trim());
        org.setContactEmail(req.contactEmail().trim().toLowerCase());
        org.setContactPhone(req.contactPhone().trim());
        org.setWebsiteUrl(req.websiteUrl());
        org.setRegistrationType(req.registrationType());
        org.setRegistrationNumber(req.registrationNumber());
        org.setRegistrationAuthority(req.registrationAuthority());
        org.setRegistrationDate(req.registrationDate());
        org.setRegistrationExpiryDate(req.registrationExpiryDate());
        org.setServiceArea(req.serviceArea().trim());
        org.setAddressLine(req.addressLine().trim());
        org.setCity(req.city().trim());
        org.setState(req.state().trim());
        org.setPincode(req.pincode().trim());
        org.setVerificationStatus(PartnerVerificationStatus.PENDING);
        org.setSubmittedAt(LocalDateTime.now());

        PartnerOrganization saved = partnerRepository.save(org);
        auditTrailService.record(owner, "PARTNER_ORGANIZATION", saved.getPartnerId(), "PARTNER_REGISTERED",
                "Registered partner organization " + saved.getOrganizationName()
                        + " (" + saved.getApplicationNumber() + ")");
        return PartnerResponse.from(saved);
    }

    @Transactional
    public PartnerResponse updatePartner(Long partnerId, PartnerUpdateRequest req) {
        User current = securityUtils.getCurrentUser();
        PartnerOrganization org = findOrThrow(partnerId);
        enforceOwnerOrAdmin(org, current);

        if (!securityUtils.hasRole(Role.ADMIN)
                && org.getVerificationStatus() == PartnerVerificationStatus.VERIFIED) {
            throw new ConflictException("Verified partner details cannot be edited directly; contact an administrator");
        }
        validateDates(req.registrationDate(), req.registrationExpiryDate());

        org.setOrganizationName(req.organizationName().trim());
        org.setOrganizationType(req.organizationType());
        org.setOrganizationDescription(req.organizationDescription());
        org.setContactPersonName(req.contactPersonName().trim());
        org.setContactEmail(req.contactEmail().trim().toLowerCase());
        org.setContactPhone(req.contactPhone().trim());
        org.setWebsiteUrl(req.websiteUrl());
        org.setRegistrationType(req.registrationType());
        org.setRegistrationNumber(req.registrationNumber());
        org.setRegistrationAuthority(req.registrationAuthority());
        org.setRegistrationDate(req.registrationDate());
        org.setRegistrationExpiryDate(req.registrationExpiryDate());
        org.setServiceArea(req.serviceArea().trim());
        org.setAddressLine(req.addressLine().trim());
        org.setCity(req.city().trim());
        org.setState(req.state().trim());
        org.setPincode(req.pincode().trim());

        if (org.getVerificationStatus() == PartnerVerificationStatus.NEEDS_CORRECTION
                && !securityUtils.hasRole(Role.ADMIN)) {
            org.setVerificationStatus(PartnerVerificationStatus.PENDING);
            org.setSubmittedAt(LocalDateTime.now());
        }

        PartnerOrganization saved = partnerRepository.save(org);
        auditTrailService.record(current, "PARTNER_ORGANIZATION", saved.getPartnerId(), "PARTNER_UPDATED",
                "Updated partner organization " + saved.getOrganizationName());
        return PartnerResponse.from(saved);
    }

    @Transactional
    public PartnerResponse reviewPartner(Long partnerId, PartnerReviewRequest req) {
        User admin = securityUtils.getCurrentUser();
        PartnerOrganization org = findOrThrow(partnerId);
        PartnerVerificationStatus previous = org.getVerificationStatus();

        PartnerVerificationStatus newStatus = switch (req.reviewAction()) {
            case APPROVE -> PartnerVerificationStatus.VERIFIED;
            case REJECT -> PartnerVerificationStatus.REJECTED;
            case REQUEST_CORRECTION -> PartnerVerificationStatus.NEEDS_CORRECTION;
        };

        if (req.reviewAction() != ReviewAction.APPROVE
                && (req.reviewRemarks() == null || req.reviewRemarks().isBlank())) {
            throw new BadRequestException("Review remarks are required when rejecting or requesting correction");
        }

        LocalDateTime now = LocalDateTime.now();
        org.setVerificationStatus(newStatus);
        org.setReviewedBy(admin);
        org.setReviewedAt(now);
        PartnerOrganization saved = partnerRepository.save(org);

        PartnerVerificationReview review = new PartnerVerificationReview();
        review.setPartner(saved);
        review.setAdminUser(admin);
        review.setPreviousStatus(previous);
        review.setNewStatus(newStatus);
        review.setReviewAction(req.reviewAction());
        review.setReviewRemarks(req.reviewRemarks());
        reviewRepository.save(review);

        auditTrailService.record(admin, "PARTNER_ORGANIZATION", saved.getPartnerId(), "PARTNER_" + req.reviewAction().name(),
                "Partner status changed from " + previous + " to " + newStatus);
        return PartnerResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public PartnerResponse getById(Long partnerId) {
        User current = securityUtils.getCurrentUser();
        PartnerOrganization org = findOrThrow(partnerId);
        if (!securityUtils.hasAnyRole(Role.ADMIN, Role.COORDINATOR)) {
            enforceOwnerOrAdmin(org, current);
        }
        return PartnerResponse.from(org);
    }

    @Transactional(readOnly = true)
    public PartnerResponse getMyPartner() {
        Long userId = securityUtils.getCurrentUserId();
        PartnerOrganization org = partnerRepository.findByOwner_UserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("No partner organization registered for current user"));
        return PartnerResponse.from(org);
    }

    @Transactional(readOnly = true)
    public PageResponse<PartnerResponse> listPartners(
            PartnerVerificationStatus status,
            OrganizationType type,
            String city,
            String q,
            Pageable pageable) {

        Specification<PartnerOrganization> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null) {
                predicates.add(cb.equal(root.get("verificationStatus"), status));
            }
            if (type != null) {
                predicates.add(cb.equal(root.get("organizationType"), type));
            }
            if (city != null && !city.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("city")), "%" + city.trim().toLowerCase() + "%"));
            }
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("organizationName")), pattern),
                        cb.like(cb.lower(root.get("serviceArea")), pattern),
                        cb.like(cb.lower(root.get("applicationNumber")), pattern)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<PartnerOrganization> page = partnerRepository.findAll(spec, pageable);
        return PageResponse.from(page, p -> PartnerResponse.from(p, documentRepository.countByPartner_PartnerId(p.getPartnerId())));
    }

    @Transactional(readOnly = true)
    public List<PartnerReviewResponse> listReviews(Long partnerId) {
        User current = securityUtils.getCurrentUser();
        PartnerOrganization org = findOrThrow(partnerId);
        if (!securityUtils.hasRole(Role.ADMIN)) {
            enforceOwnerOrAdmin(org, current);
        }
        return reviewRepository.findByPartner_PartnerIdOrderByReviewedAtDesc(partnerId)
                .stream().map(PartnerReviewResponse::from).toList();
    }

    @Transactional
    public PartnerDocumentResponse addDocumentMetadata(Long partnerId, PartnerDocumentRequest req) {
        User current = securityUtils.getCurrentUser();
        PartnerOrganization org = findOrThrow(partnerId);
        enforceOwnerOrAdmin(org, current);

        if (req.fileSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("File size exceeds 5 MB limit");
        }
        if (!ALLOWED_MIME_TYPES.contains(req.mimeType().toLowerCase())) {
            throw new BadRequestException("Allowed MIME types are application/pdf, image/png, and image/jpeg");
        }
        String filePath = req.filePath().trim();
        validateDocumentFilePath(filePath);

        PartnerDocument doc = new PartnerDocument();
        doc.setPartner(org);
        doc.setDocumentType(req.documentType());
        doc.setDocumentName(req.documentName().trim());
        doc.setDocumentNumber(req.documentNumber());
        doc.setIssuingAuthority(req.issuingAuthority());
        doc.setFilePath(filePath);
        doc.setMimeType(req.mimeType().toLowerCase());
        doc.setFileSize(req.fileSize());

        PartnerDocument saved = documentRepository.save(doc);
        auditTrailService.record(current, "PARTNER_DOCUMENT", saved.getDocumentId(), "PARTNER_DOCUMENT_ADDED",
                "Added document " + saved.getDocumentName() + " for partner " + org.getPartnerId());
        return PartnerDocumentResponse.from(saved);
    }

    @Transactional
    public PartnerDocumentResponse uploadDocument(
            Long partnerId,
            PartnerDocumentType documentType,
            String documentName,
            String documentNumber,
            String issuingAuthority,
            MultipartFile file) {

        User current = securityUtils.getCurrentUser();
        PartnerOrganization org = findOrThrow(partnerId);
        enforceOwnerOrAdmin(org, current);

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file must not be empty");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("Uploaded file exceeds maximum allowed size of 5 MB");
        }
        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        if (!ALLOWED_MIME_TYPES.contains(contentType)) {
            throw new BadRequestException("Only PDF, PNG, and JPEG files are permitted");
        }

        String ext = switch (contentType) {
            case "application/pdf" -> ".pdf";
            case "image/png" -> ".png";
            case "image/jpeg" -> ".jpg";
            default -> throw new BadRequestException("Unsupported file type");
        };

        Path target = null;
        try {
            if (!matchesMagicBytes(file, contentType)) {
                throw new BadRequestException("Uploaded file content does not match declared file type");
            }
            Path partnerFolder = uploadDir.resolve("partner-" + org.getPartnerId()).normalize();
            if (!partnerFolder.startsWith(uploadDir)) {
                throw new BadRequestException("Invalid upload path");
            }
            Files.createDirectories(partnerFolder);
            String storedName = UUID.randomUUID() + ext;
            target = partnerFolder.resolve(storedName).normalize();
            if (!target.startsWith(partnerFolder)) {
                throw new BadRequestException("Invalid upload target path");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            PartnerDocument doc = new PartnerDocument();
            doc.setPartner(org);
            doc.setDocumentType(documentType);
            doc.setDocumentName(documentName != null && !documentName.isBlank()
                    ? documentName.trim() : "document" + ext);
            doc.setDocumentNumber(documentNumber);
            doc.setIssuingAuthority(issuingAuthority);
            doc.setFilePath("partner-" + org.getPartnerId() + "/" + storedName);
            doc.setMimeType(contentType);
            doc.setFileSize(file.getSize());

            PartnerDocument saved = documentRepository.save(doc);
            auditTrailService.record(current, "PARTNER_DOCUMENT", saved.getDocumentId(), "PARTNER_DOCUMENT_UPLOADED",
                    "Uploaded document " + saved.getDocumentName() + " for partner " + org.getPartnerId());
            return PartnerDocumentResponse.from(saved);
        } catch (BadRequestException ex) {
            throw ex;
        } catch (IOException ex) {
            deleteQuietly(target);
            throw new IllegalStateException("Failed to store uploaded document", ex);
        } catch (RuntimeException ex) {
            deleteQuietly(target);
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public DownloadedDocument downloadDocument(Long partnerId, Long documentId) {
        User current = securityUtils.getCurrentUser();
        PartnerOrganization org = findOrThrow(partnerId);
        if (!securityUtils.hasRole(Role.ADMIN)) {
            enforceOwnerOrAdmin(org, current);
        }

        PartnerDocument doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with ID: " + documentId));
        if (doc.getPartner() == null || !doc.getPartner().getPartnerId().equals(partnerId)) {
            throw new ResourceNotFoundException("Document " + documentId + " does not belong to partner " + partnerId);
        }

        String storedPath = doc.getFilePath();
        if (storedPath == null || storedPath.isBlank()
                || storedPath.startsWith("http://") || storedPath.startsWith("https://")) {
            throw new BadRequestException("Document is stored externally and cannot be downloaded from this endpoint");
        }

        try {
            Path resolved = uploadDir.resolve(storedPath).normalize();
            if (!resolved.startsWith(uploadDir)) {
                throw new BadRequestException("Invalid document path");
            }
            if (!Files.exists(resolved) || !Files.isReadable(resolved)) {
                throw new ResourceNotFoundException("Stored file for document ID " + documentId + " was not found");
            }
            Resource resource = new UrlResource(resolved.toUri());
            String safeName = sanitizeFilename(doc.getDocumentName(), doc.getMimeType());
            return new DownloadedDocument(resource, doc.getMimeType(), safeName);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read document file", ex);
        }
    }

    public record DownloadedDocument(Resource resource, String contentType, String filename) {}

    @Transactional(readOnly = true)
    public List<PartnerDocumentResponse> listDocuments(Long partnerId) {
        User current = securityUtils.getCurrentUser();
        PartnerOrganization org = findOrThrow(partnerId);
        if (!securityUtils.hasRole(Role.ADMIN)) {
            enforceOwnerOrAdmin(org, current);
        }
        return documentRepository.findByPartner_PartnerId(partnerId)
                .stream().map(PartnerDocumentResponse::from).toList();
    }

    private PartnerOrganization findOrThrow(Long partnerId) {
        return partnerRepository.findById(partnerId)
                .orElseThrow(() -> new ResourceNotFoundException("Partner organization not found with ID: " + partnerId));
    }

    private void enforceOwnerOrAdmin(PartnerOrganization org, User current) {
        boolean isOwner = org.getOwner() != null && org.getOwner().getUserId().equals(current.getUserId());
        if (!isOwner && current.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You do not have permission to access this partner organization");
        }
    }

    private void validateDates(LocalDate regDate, LocalDate expiryDate) {
        if (regDate != null && expiryDate != null && expiryDate.isBefore(regDate)) {
            throw new BadRequestException("Registration expiry date cannot be before registration date");
        }
    }

    private void validateDocumentFilePath(String path) {
        if (path.contains("..") || path.contains("\\") || path.startsWith("/")) {
            throw new BadRequestException("Invalid document file path");
        }
        String lower = path.toLowerCase();
        if (lower.contains(":") && !(lower.startsWith("http://") || lower.startsWith("https://"))) {
            throw new BadRequestException("Unsupported file path scheme; use a relative path or http/https URL");
        }
    }

    private boolean matchesMagicBytes(MultipartFile file, String contentType) throws IOException {
        byte[] header = new byte[8];
        int read;
        try (InputStream in = file.getInputStream()) {
            read = in.read(header);
        }
        if (read < 3) {
            return false;
        }
        return switch (contentType) {
            case "application/pdf" -> read >= 5
                    && header[0] == 0x25 && header[1] == 0x50 && header[2] == 0x44
                    && header[3] == 0x46 && header[4] == 0x2D;
            case "image/png" -> read >= 8
                    && (header[0] & 0xFF) == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47
                    && header[4] == 0x0D && header[5] == 0x0A && header[6] == 0x1A && header[7] == 0x0A;
            case "image/jpeg" -> (header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8 && (header[2] & 0xFF) == 0xFF;
            default -> false;
        };
    }

    private String sanitizeFilename(String rawName, String mimeType) {
        String base = (rawName == null || rawName.isBlank()) ? "document" : rawName.trim();
        base = base.replaceAll("[^A-Za-z0-9._-]", "_");
        if (base.isBlank()) {
            base = "document";
        }
        String ext = switch (mimeType != null ? mimeType.toLowerCase() : "") {
            case "application/pdf" -> ".pdf";
            case "image/png" -> ".png";
            case "image/jpeg" -> ".jpg";
            default -> "";
        };
        if (!ext.isEmpty() && !base.toLowerCase().endsWith(ext)) {
            base = base + ext;
        }
        return base;
    }

    private void deleteQuietly(Path target) {
        if (target == null) {
            return;
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException ignored) {
            // Best-effort cleanup after failed DB persistence.
        }
    }

    private String generateApplicationNumber() {
        String number;
        do {
            number = "RLP-" + LocalDate.now().getYear() + "-"
                    + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        } while (partnerRepository.existsByApplicationNumber(number));
        return number;
    }
}
