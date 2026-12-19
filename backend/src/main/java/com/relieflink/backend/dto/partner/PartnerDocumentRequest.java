package com.relieflink.backend.dto.partner;

import com.relieflink.backend.entity.PartnerDocumentType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record PartnerDocumentRequest(
        @NotNull(message = "Document type is required")
        PartnerDocumentType documentType,

        @NotBlank(message = "Document name is required")
        @Size(max = 150)
        String documentName,

        @Size(max = 100)
        String documentNumber,

        @Size(max = 150)
        String issuingAuthority,

        @NotBlank(message = "File path is required")
        @Size(max = 500)
        String filePath,

        @NotBlank(message = "MIME type is required")
        @Size(max = 100)
        String mimeType,

        @NotNull(message = "File size is required")
        @Positive(message = "File size must be positive")
        Long fileSize
) {}
