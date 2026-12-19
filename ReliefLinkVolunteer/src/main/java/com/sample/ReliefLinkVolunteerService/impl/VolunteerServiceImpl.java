
package com.sample.ReliefLinkVolunteer.service.impl;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.ReliefLinkVolunteer.dto.*;
import com.sample.ReliefLinkVolunteer.entity.User;
import com.sample.ReliefLinkVolunteer.entity.VolunteerProfile;
import com.sample.ReliefLinkVolunteer.enums.Role;
import com.sample.ReliefLinkVolunteer.exception.ResourceNotFoundException;
import com.sample.ReliefLinkVolunteer.repository.UserRepository;
import com.sample.ReliefLinkVolunteer.repository.VolunteerProfileRepository;
import com.sample.ReliefLinkVolunteer.service.VolunteerService;

@Service
public class VolunteerServiceImpl implements VolunteerService {

    private final UserRepository userRepository;
    private final VolunteerProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;

    public VolunteerServiceImpl(
            UserRepository userRepository,
            VolunteerProfileRepository profileRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public VolunteerProfileResponse registerVolunteer(
            VolunteerRegistrationRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered");
        }

        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.VOLUNTEER);
        user.setAccountStatus("ACTIVE");
        user.setEmailVerified(false);

        User savedUser = userRepository.save(user);

        VolunteerProfile profile = new VolunteerProfile();

        profile.setUserId(savedUser.getUserId());
        profile.setAge(request.getAge());
        profile.setAddress(request.getAddress());
        profile.setCity(request.getCity());
        profile.setState(request.getState());
        profile.setSkills(request.getSkills());
        profile.setAvailability(request.getAvailability());
        profile.setExperience(request.getExperience());
        profile.setEmergencyContact(request.getEmergencyContact());

        VolunteerProfile savedProfile =
                profileRepository.save(profile);

        return mapToResponse(savedUser, savedProfile);
    }

    @Override
    public VolunteerProfileResponse getVolunteerProfile(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        VolunteerProfile profile =
                profileRepository.findByUserId(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Volunteer profile not found"));

        return mapToResponse(user, profile);
    }

    @Override
    @Transactional
    public VolunteerProfileResponse updateVolunteerProfile(
            Long userId,
            VolunteerProfileUpdateRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        VolunteerProfile profile =
                profileRepository.findByUserId(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Volunteer profile not found"));

        if (request.getAge() != null)
            profile.setAge(request.getAge());

        if (request.getAddress() != null)
            profile.setAddress(request.getAddress());

        if (request.getCity() != null)
            profile.setCity(request.getCity());

        if (request.getState() != null)
            profile.setState(request.getState());

        if (request.getSkills() != null)
            profile.setSkills(request.getSkills());

        if (request.getAvailability() != null)
            profile.setAvailability(request.getAvailability());

        if (request.getExperience() != null)
            profile.setExperience(request.getExperience());

        if (request.getEmergencyContact() != null)
            profile.setEmergencyContact(request.getEmergencyContact());

        VolunteerProfile savedProfile =
                profileRepository.save(profile);

        return mapToResponse(user, savedProfile);
    }

    @Override
    @Transactional
    public VolunteerProfileResponse updateAvailability(
            Long userId,
            String availability) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        VolunteerProfile profile =
                profileRepository.findByUserId(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Volunteer profile not found"));

        if (!availability.equalsIgnoreCase("Available")
                && !availability.equalsIgnoreCase("Unavailable")) {
            throw new IllegalArgumentException(
                    "Availability must be Available or Unavailable");
        }

        profile.setAvailability(availability);

        return mapToResponse(user, profileRepository.save(profile));
    }

    private VolunteerProfileResponse mapToResponse(
            User user,
            VolunteerProfile profile) {

        VolunteerProfileResponse response =
                new VolunteerProfileResponse();

        response.setProfileId(profile.getProfileId());
        response.setUserId(user.getUserId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setAge(profile.getAge());
        response.setAddress(profile.getAddress());
        response.setCity(profile.getCity());
        response.setState(profile.getState());
        response.setSkills(profile.getSkills());
        response.setAvailability(profile.getAvailability());
        response.setExperience(profile.getExperience());
        response.setEmergencyContact(profile.getEmergencyContact());
        response.setAccountStatus(user.getAccountStatus());

        return response;
    }
}
