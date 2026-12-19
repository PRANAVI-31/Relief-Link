package com.relieflink.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.relieflink.backend.entity.CoordinatorProfile;

public interface CoordinatorProfileRepository extends JpaRepository<CoordinatorProfile, Long> {

    Optional<CoordinatorProfile> findByUser_UserId(Long userId);

    boolean existsByUser_UserId(Long userId);
}
