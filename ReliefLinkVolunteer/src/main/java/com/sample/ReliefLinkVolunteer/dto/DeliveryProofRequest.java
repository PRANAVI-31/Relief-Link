package com.sample.ReliefLinkVolunteer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DeliveryProofRequest {

    @NotBlank(message = "Proof URL is required")
    @Size(max = 2048)
    private String proofUrl;
}