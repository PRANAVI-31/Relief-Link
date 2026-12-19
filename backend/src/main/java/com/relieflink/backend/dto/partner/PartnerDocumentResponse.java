package com.relieflink.backend.dto.partner;

import java.time.LocalDateTime;

import com.relieflink.backend.entity.PartnerDocument;
import com.relieflink.backend.entity.PartnerDocumentType;

public record PartnerDocumentResponse(
        Long documentId,
        Long partnerId,
        PartnerDocumentType documentType,
        String documentName,
        String documentNumber,
        String issuingAuthority,
        String filePath,
        String mimeType,
        Long fileSize,
        LocalDateTime uploadedAt
) {
    public static PartnerDocumentResponse from(PartnerDocument d) {
        return new PartnerDocumentResponse(
                d.getDocumentId(),
                d.getPartner() != null ? d.getPartner().getPartnerId() : null,
                d.getDocumentType(),
                d.getDocumentName(),
                d.getDocumentNumber(),
                d.getIssuingAuthority(),
                d.getFilePath(),
                d.getMimeType(),
                d.getFileSize(),
                d.getUploadedAt()
        );
    }
}
