package com.relieflink.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.relieflink.backend.entity.DeliveryProof;
import com.relieflink.backend.entity.DeliveryProofStatus;

public interface DeliveryProofRepository extends JpaRepository<DeliveryProof, Long>, JpaSpecificationExecutor<DeliveryProof> {

    List<DeliveryProof> findByDispatch_DispatchId(Long dispatchId);

    boolean existsByDispatch_DispatchIdAndVerificationStatus(Long dispatchId, DeliveryProofStatus status);

    long countByVerificationStatus(DeliveryProofStatus status);

    long countByDispatch_Volunteer_User_UserIdAndVerificationStatus(Long userId, DeliveryProofStatus status);
}
