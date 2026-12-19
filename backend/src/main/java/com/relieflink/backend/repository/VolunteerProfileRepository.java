package com.relieflink.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.relieflink.backend.entity.VolunteerAvailabilityStatus;
import com.relieflink.backend.entity.VolunteerProfile;

public interface VolunteerProfileRepository
        extends JpaRepository<VolunteerProfile, Long>, JpaSpecificationExecutor<VolunteerProfile> {

    Optional<VolunteerProfile> findByUser_UserId(Long userId);

    boolean existsByUser_UserId(Long userId);

    long countByAvailabilityStatus(VolunteerAvailabilityStatus status);
}
