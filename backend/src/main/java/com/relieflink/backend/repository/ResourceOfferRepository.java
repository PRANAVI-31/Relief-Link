package com.relieflink.backend.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.relieflink.backend.entity.OfferStatus;
import com.relieflink.backend.entity.ResourceOffer;

import jakarta.persistence.LockModeType;

public interface ResourceOfferRepository extends JpaRepository<ResourceOffer, Long>, JpaSpecificationExecutor<ResourceOffer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM ResourceOffer o WHERE o.offerId = :offerId")
    Optional<ResourceOffer> findByIdForUpdate(@Param("offerId") Long offerId);

    long countByStatus(OfferStatus status);

    long countByPartner_PartnerId(Long partnerId);

    long countByPartner_PartnerIdAndStatus(Long partnerId, OfferStatus status);

    List<ResourceOffer> findByStatusAndAvailabilityEndBefore(OfferStatus status, LocalDate date);

    List<ResourceOffer> findByStatus(OfferStatus status);

    List<ResourceOffer> findByPartner_PartnerIdAndStatus(Long partnerId, OfferStatus status);
}
