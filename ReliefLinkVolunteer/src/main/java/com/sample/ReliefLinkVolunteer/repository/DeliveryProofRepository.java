package com.sample.ReliefLinkVolunteer.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sample.ReliefLinkVolunteer.entity.DeliveryProof;

public interface DeliveryProofRepository
        extends JpaRepository<DeliveryProof, Long> {

    List<DeliveryProof> findByDispatchId(Long dispatchId);
}