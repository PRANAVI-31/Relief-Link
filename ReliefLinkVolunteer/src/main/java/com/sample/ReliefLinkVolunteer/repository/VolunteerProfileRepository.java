package com.sample.ReliefLinkVolunteer.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sample.ReliefLinkVolunteer.entity.VolunteerProfile;

public interface VolunteerProfileRepository
        extends JpaRepository<VolunteerProfile, Long> {

    Optional<VolunteerProfile> findByUserId(Long userId);

    boolean existsByUserId(Long userId);
}