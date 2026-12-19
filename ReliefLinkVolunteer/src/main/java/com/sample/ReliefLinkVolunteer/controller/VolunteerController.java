
package com.sample.ReliefLinkVolunteer.controller;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.sample.ReliefLinkVolunteer.dto.VolunteerRegistrationRequest;
import com.sample.ReliefLinkVolunteer.dto.VolunteerProfileResponse;
import com.sample.ReliefLinkVolunteer.dto.VolunteerProfileUpdateRequest;
import com.sample.ReliefLinkVolunteer.security.CustomUserDetails;
import com.sample.ReliefLinkVolunteer.service.VolunteerService;

@RestController
@RequestMapping("/api/volunteers")
public class VolunteerController {

    private final VolunteerService volunteerService;

    public VolunteerController(VolunteerService volunteerService) {
        this.volunteerService = volunteerService;
    }

    // Volunteer Registration
    @PostMapping("/register")
    public ResponseEntity<VolunteerProfileResponse> registerVolunteer(
            @Valid @RequestBody VolunteerRegistrationRequest request) {

        VolunteerProfileResponse response =
                volunteerService.registerVolunteer(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // View Own Profile
    @GetMapping("/profile")
    public ResponseEntity<VolunteerProfileResponse> getProfile(
            @AuthenticationPrincipal CustomUserDetails user) {

        return ResponseEntity.ok(
                volunteerService.getVolunteerProfile(user.getUserId()));
    }

    // Update Own Profile
    @PutMapping("/profile")
    public ResponseEntity<VolunteerProfileResponse> updateProfile(
            @AuthenticationPrincipal CustomUserDetails user,
            @Valid @RequestBody VolunteerProfileUpdateRequest request) {

        return ResponseEntity.ok(
                volunteerService.updateVolunteerProfile(
                        user.getUserId(), request));
    }

    // Update Availability
    @PutMapping("/availability")
    public ResponseEntity<VolunteerProfileResponse> updateAvailability(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestParam String availability) {

        return ResponseEntity.ok(
                volunteerService.updateAvailability(
                        user.getUserId(), availability));
    }
}
