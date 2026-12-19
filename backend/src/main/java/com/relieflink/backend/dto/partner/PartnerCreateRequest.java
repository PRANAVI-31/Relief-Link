package com.relieflink.backend.dto.partner;

import java.time.LocalDate;

import com.relieflink.backend.entity.OrganizationType;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PartnerCreateRequest(
        @NotBlank(message = "Organization name is required")
        @Size(max = 150)
        String organizationName,

        @NotNull(message = "Organization type is required")
        OrganizationType organizationType,

        @Size(max = 2000)
        String organizationDescription,

        @NotBlank(message = "Contact person name is required")
        @Size(max = 100)
        String contactPersonName,

        @NotBlank(message = "Contact email is required")
        @Email(message = "Contact email must be valid")
        @Size(max = 150)
        String contactEmail,

        @NotBlank(message = "Contact phone is required")
        @Pattern(regexp = "^[0-9+\\-]{7,15}$", message = "Contact phone must be 7-15 digits")
        String contactPhone,

        @Size(max = 255)
        String websiteUrl,

        @Size(max = 100)
        String registrationType,

        @Size(max = 100)
        String registrationNumber,

        @Size(max = 150)
        String registrationAuthority,

        LocalDate registrationDate,
        LocalDate registrationExpiryDate,

        @NotBlank(message = "Service area is required")
        @Size(max = 255)
        String serviceArea,

        @NotBlank(message = "Address line is required")
        @Size(max = 255)
        String addressLine,

        @NotBlank(message = "City is required")
        @Size(max = 100)
        String city,

        @NotBlank(message = "State is required")
        @Size(max = 100)
        String state,

        @NotBlank(message = "Pincode is required")
        @Pattern(regexp = "^[0-9A-Za-z\\-]{4,10}$", message = "Pincode must be 4-10 characters")
        String pincode
) {}
