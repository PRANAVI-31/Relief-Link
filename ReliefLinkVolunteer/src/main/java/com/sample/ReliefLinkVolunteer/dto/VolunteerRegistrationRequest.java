package com.sample.ReliefLinkVolunteer.dto;

import jakarta.validation.constraints.*;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VolunteerRegistrationRequest {

    @NotBlank(message = "Full name is required")
    @Size(max = 100)
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email")
    @Size(max = 150)
    private String email;

    @NotBlank(message = "Phone number is required")
    @Size(max = 15)
    private String phoneNumber;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must contain at least 8 characters")
    private String password;

    @Min(value = 18, message = "Volunteer must be at least 18 years old")
    @Max(value = 100, message = "Enter a valid age")
    private Integer age;

    private String address;

    private String city;

    private String state;

    private String skills;

    private String availability;

    private String experience;

    private String emergencyContact;
}