package com.relieflink.backend.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.relieflink.backend.entity.DeliveryProofStatus;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.DispatchTask;

import jakarta.persistence.LockModeType;

public interface DispatchTaskRepository extends JpaRepository<DispatchTask, Long>, JpaSpecificationExecutor<DispatchTask> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM DispatchTask d WHERE d.dispatchId = :dispatchId")
    Optional<DispatchTask> findByIdForUpdate(@Param("dispatchId") Long dispatchId);

    List<DispatchTask> findByAllocation_AllocationId(Long allocationId);

    @Query("SELECT COALESCE(SUM(d.assignedQuantity), 0) FROM DispatchTask d "
            + "WHERE d.allocation.allocationId = :allocationId "
            + "AND d.status NOT IN (:declined, :cancelled)")
    long sumActiveAssignedQuantityByAllocationId(
            @Param("allocationId") Long allocationId,
            @Param("declined") DispatchStatus declined,
            @Param("cancelled") DispatchStatus cancelled);

    @Query("SELECT COUNT(d) FROM DispatchTask d "
            + "WHERE d.status IN (:pending, :accepted, :pickedUp) "
            + "AND d.plannedAt IS NOT NULL AND d.plannedAt < :cutoff")
    long countOverdueDispatches(
            @Param("pending") DispatchStatus pending,
            @Param("accepted") DispatchStatus accepted,
            @Param("pickedUp") DispatchStatus pickedUp,
            @Param("cutoff") LocalDateTime cutoff);

    @Query("SELECT COALESCE(SUM(d.assignedQuantity), 0) FROM DispatchTask d "
            + "WHERE d.allocation.allocationId = :allocationId "
            + "AND d.status = :delivered "
            + "AND EXISTS (SELECT p FROM DeliveryProof p "
            + "WHERE p.dispatch.dispatchId = d.dispatchId AND p.verificationStatus = :verified)")
    long sumVerifiedDeliveredQuantityByAllocationId(
            @Param("allocationId") Long allocationId,
            @Param("delivered") DispatchStatus delivered,
            @Param("verified") DeliveryProofStatus verified);

    @Query("SELECT COALESCE(SUM(d.assignedQuantity), 0) FROM DispatchTask d "
            + "WHERE d.allocation.need.needId = :needId "
            + "AND d.allocation.status <> com.relieflink.backend.entity.AllocationStatus.cancelled "
            + "AND d.status = :delivered "
            + "AND EXISTS (SELECT p FROM DeliveryProof p "
            + "WHERE p.dispatch.dispatchId = d.dispatchId AND p.verificationStatus = :verified)")
    long sumVerifiedDeliveredQuantityByNeedId(
            @Param("needId") Long needId,
            @Param("delivered") DispatchStatus delivered,
            @Param("verified") DeliveryProofStatus verified);

    @Query("SELECT d.allocation.need.needId, COALESCE(SUM(d.assignedQuantity), 0) FROM DispatchTask d "
            + "WHERE d.allocation.status <> com.relieflink.backend.entity.AllocationStatus.cancelled "
            + "AND d.status = :delivered "
            + "AND EXISTS (SELECT p FROM DeliveryProof p "
            + "WHERE p.dispatch.dispatchId = d.dispatchId AND p.verificationStatus = :verified) "
            + "GROUP BY d.allocation.need.needId")
    List<Object[]> sumVerifiedDeliveredQuantityGroupedByNeedId(
            @Param("delivered") DispatchStatus delivered,
            @Param("verified") DeliveryProofStatus verified);

    long countByVolunteer_User_UserId(Long userId);

    long countByVolunteer_User_UserIdAndStatus(Long userId, DispatchStatus status);

    List<DispatchTask> findByVolunteer_User_UserIdOrderByDispatchIdDesc(Long userId);
}
