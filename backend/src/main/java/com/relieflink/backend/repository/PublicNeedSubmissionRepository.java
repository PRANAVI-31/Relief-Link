package com.relieflink.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.relieflink.backend.entity.PublicNeedSubmission;
import com.relieflink.backend.entity.SubmissionStatus;

public interface PublicNeedSubmissionRepository
        extends JpaRepository<PublicNeedSubmission, Long>, JpaSpecificationExecutor<PublicNeedSubmission> {

    long countByStatus(SubmissionStatus status);
}
