package com.relieflink.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.relieflink.backend.entity.CoordinatorVerificationStatus;
import com.relieflink.backend.entity.VolunteerApplication;

public interface VolunteerApplicationRepository
        extends JpaRepository<VolunteerApplication, Long>, JpaSpecificationExecutor<VolunteerApplication> {

    Optional<VolunteerApplication> findByUser_UserId(Long userId);

    boolean existsByUser_UserId(Long userId);

    long countByVerificationStatus(CoordinatorVerificationStatus status);
}
