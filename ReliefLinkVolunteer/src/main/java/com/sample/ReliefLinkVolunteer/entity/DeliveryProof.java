package com.sample.ReliefLinkVolunteer.entity;

import java.time.LocalDateTime;

import com.sample.ReliefLinkVolunteer.enums.ProofVerificationStatus;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "delivery_proof")
@Getter
@Setter
@NoArgsConstructor
public class DeliveryProof {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "proof_id")
    private Long proofId;

    @Column(name = "dispatch_id", nullable = false)
    private Long dispatchId;

    @Column(name = "proof_url", nullable = false, length = 2048)
    private String proofUrl;

    @Column(name = "submitted_at", insertable = false, updatable = false)
    private LocalDateTime submittedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_status")
    private ProofVerificationStatus verificationStatus;

    @Column(name = "reviewed_by")
    private Long reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "reviewer_notes", columnDefinition = "TEXT")
    private String reviewerNotes;
}