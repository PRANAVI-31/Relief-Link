package com.relieflink.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.PartnerVerificationStatus;

public interface PartnerOrganizationRepository
        extends JpaRepository<PartnerOrganization, Long>, JpaSpecificationExecutor<PartnerOrganization> {

    Optional<PartnerOrganization> findByOwner_UserId(Long ownerUserId);

    boolean existsByOwner_UserId(Long ownerUserId);

    boolean existsByApplicationNumber(String applicationNumber);

    long countByVerificationStatus(PartnerVerificationStatus status);
}
