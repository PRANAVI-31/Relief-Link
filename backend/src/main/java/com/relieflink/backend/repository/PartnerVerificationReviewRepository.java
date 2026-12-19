package com.relieflink.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.relieflink.backend.entity.PartnerVerificationReview;

public interface PartnerVerificationReviewRepository extends JpaRepository<PartnerVerificationReview, Long> {

    List<PartnerVerificationReview> findByPartner_PartnerIdOrderByReviewedAtDesc(Long partnerId);
}
