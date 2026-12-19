package com.relieflink.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.relieflink.backend.entity.Allocation;
import com.relieflink.backend.entity.AllocationStatus;

import jakarta.persistence.LockModeType;

public interface AllocationRepository extends JpaRepository<Allocation, Long>, JpaSpecificationExecutor<Allocation> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Allocation a WHERE a.allocationId = :allocationId")
    Optional<Allocation> findByIdForUpdate(@Param("allocationId") Long allocationId);

    List<Allocation> findByNeed_NeedId(Long needId);

    List<Allocation> findByOffer_OfferId(Long offerId);

    @Query("SELECT COALESCE(SUM(a.allocatedQuantity), 0) FROM Allocation a "
            + "WHERE a.offer.offerId = :offerId AND a.status <> :cancelled")
    long sumActiveAllocatedQuantityByOfferId(
            @Param("offerId") Long offerId,
            @Param("cancelled") AllocationStatus cancelled);

    @Query("SELECT COALESCE(SUM(a.allocatedQuantity), 0) FROM Allocation a "
            + "WHERE a.need.needId = :needId AND a.status <> :cancelled")
    long sumActiveAllocatedQuantityByNeedId(
            @Param("needId") Long needId,
            @Param("cancelled") AllocationStatus cancelled);

    @Query("SELECT a.offer.offerId, COALESCE(SUM(a.allocatedQuantity), 0) FROM Allocation a "
            + "WHERE a.status <> :cancelled GROUP BY a.offer.offerId")
    List<Object[]> sumActiveAllocatedQuantityGroupedByOfferId(@Param("cancelled") AllocationStatus cancelled);

    @Query("SELECT a.need.needId, COALESCE(SUM(a.allocatedQuantity), 0) FROM Allocation a "
            + "WHERE a.status <> :cancelled GROUP BY a.need.needId")
    List<Object[]> sumActiveAllocatedQuantityGroupedByNeedId(@Param("cancelled") AllocationStatus cancelled);

    boolean existsByOffer_OfferIdAndStatusIn(Long offerId, Collection<AllocationStatus> statuses);

    long countByStatus(AllocationStatus status);

    long countByStatusNot(AllocationStatus status);

    long countByOffer_Partner_PartnerId(Long partnerId);

    long countByCreatedBy_UserId(Long userId);
}
