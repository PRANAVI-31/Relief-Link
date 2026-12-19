package com.sample.ReliefLinkVolunteer.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class VolunteerProfileResponse {

    private Long profileId;

    private Long userId;

    private String fullName;

    private String email;

    private String phoneNumber;

    private Integer age;

    private String address;

    private String city;

    private String state;

    private String skills;

    private String availability;

    private String experience;

    private String emergencyContact;

    private String accountStatus;
}