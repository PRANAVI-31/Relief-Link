package com.relieflink.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;

import jakarta.persistence.LockModeType;

public interface AidNeedRepository extends JpaRepository<AidNeed, Long>, JpaSpecificationExecutor<AidNeed> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT n FROM AidNeed n WHERE n.needId = :needId")
    Optional<AidNeed> findByIdForUpdate(@Param("needId") Long needId);

    boolean existsBySourceSubmission_SubmissionId(Long submissionId);

    long countByStatus(AidNeedStatus status);

    long countByCreatedBy_UserId(Long userId);
}
