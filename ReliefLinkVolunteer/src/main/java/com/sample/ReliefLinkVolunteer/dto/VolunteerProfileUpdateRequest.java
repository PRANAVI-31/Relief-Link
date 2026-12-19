package com.sample.ReliefLinkVolunteer.dto;

import jakarta.validation.constraints.*;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VolunteerProfileUpdateRequest {

    @Min(value = 18, message = "Age must be at least 18")
    @Max(value = 100, message = "Enter a valid age")
    private Integer age;

    private String address;

    private String city;

    private String state;

    private String skills;

    private String availability;

    private String experience;

    @Size(max = 15, message = "Emergency contact is too long")
    private String emergencyContact;
}