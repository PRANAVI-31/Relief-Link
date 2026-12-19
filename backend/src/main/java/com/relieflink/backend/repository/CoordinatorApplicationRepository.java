package com.relieflink.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.relieflink.backend.entity.CoordinatorApplication;
import com.relieflink.backend.entity.CoordinatorVerificationStatus;

public interface CoordinatorApplicationRepository
        extends JpaRepository<CoordinatorApplication, Long>, JpaSpecificationExecutor<CoordinatorApplication> {

    Optional<CoordinatorApplication> findByUser_UserId(Long userId);

    boolean existsByUser_UserId(Long userId);

    long countByVerificationStatus(CoordinatorVerificationStatus status);
}
