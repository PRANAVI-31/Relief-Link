package com.relieflink.backend.dto.dispatch;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DeliveryConfirmRequest(
        @NotBlank(message = "Proof URL or acknowledgement reference is required")
        @Size(max = 2048)
        String proofUrl,

        @Size(max = 2000)
        String notes
) {}
