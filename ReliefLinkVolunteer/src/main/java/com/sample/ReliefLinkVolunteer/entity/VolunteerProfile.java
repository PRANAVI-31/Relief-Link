package com.sample.ReliefLinkVolunteer.entity;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "volunteer_profile")
@Getter
@Setter
@NoArgsConstructor
public class VolunteerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "profile_id")
    private Long profileId;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "age")
    private Integer age;

    @Column(name = "address")
    private String address;

    @Column(name = "city")
    private String city;

    @Column(name = "state")
    private String state;

    @Column(name = "skills", columnDefinition = "TEXT")
    private String skills;

    @Column(name = "availability")
    private String availability;

    @Column(name = "experience", columnDefinition = "TEXT")
    private String experience;

    @Column(name = "emergency_contact")
    private String emergencyContact;
}