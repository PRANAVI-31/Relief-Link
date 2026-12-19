package com.relieflink.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.relieflink.backend.entity.PartnerDocument;

public interface PartnerDocumentRepository extends JpaRepository<PartnerDocument, Long> {

    List<PartnerDocument> findByPartner_PartnerId(Long partnerId);

    long countByPartner_PartnerId(Long partnerId);
}
