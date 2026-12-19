
package com.relieflink.backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "partner_verification_reviews")
public class PartnerVerificationReview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "review_id")
    private Long reviewId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partner_id", nullable = false)
    private PartnerOrganization partner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admin_user_id", nullable = false)
    private User adminUser;

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_status", length = 30)
    private PartnerVerificationStatus previousStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status", nullable = false, length = 30)
    private PartnerVerificationStatus newStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "review_action", nullable = false, length = 30)
    private ReviewAction reviewAction;

    @Column(name = "review_remarks", columnDefinition = "TEXT")
    private String reviewRemarks;

    @Column(name = "reviewed_at", insertable = false, updatable = false)
    private LocalDateTime reviewedAt;

    public Long getReviewId() {
        return reviewId;
    }

    public void setReviewId(Long reviewId) {
        this.reviewId = reviewId;
    }

    public PartnerOrganization getPartner() {
        return partner;
    }

    public void setPartner(PartnerOrganization partner) {
        this.partner = partner;
    }

    public User getAdminUser() {
        return adminUser;
    }

    public void setAdminUser(User adminUser) {
        this.adminUser = adminUser;
    }

    public PartnerVerificationStatus getPreviousStatus() {
        return previousStatus;
    }

    public void setPreviousStatus(PartnerVerificationStatus previousStatus) {
        this.previousStatus = previousStatus;
    }

    public PartnerVerificationStatus getNewStatus() {
        return newStatus;
    }

    public void setNewStatus(PartnerVerificationStatus newStatus) {
        this.newStatus = newStatus;
    }

    public ReviewAction getReviewAction() {
        return reviewAction;
    }

    public void setReviewAction(ReviewAction reviewAction) {
        this.reviewAction = reviewAction;
    }

    public String getReviewRemarks() {
        return reviewRemarks;
    }

    public void setReviewRemarks(String reviewRemarks) {
        this.reviewRemarks = reviewRemarks;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }
}
