package com.sample.ReliefLinkVolunteer.entity;

import java.time.LocalDateTime;

import com.sample.ReliefLinkVolunteer.enums.DispatchStatus;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "dispatch_tasks")
@Getter
@Setter
@NoArgsConstructor
public class DispatchTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "dispatch_id")
    private Long dispatchId;

    @Column(name = "allocation_id", nullable = false)
    private Long allocationId;

    @Column(name = "volunteer_id", nullable = false)
    private Long volunteerId;

    @Column(name = "planned_at")
    private LocalDateTime plannedAt;

    @Column(name = "accepted_at")
    private LocalDateTime acceptedAt;

    @Column(name = "picked_up_at")
    private LocalDateTime pickedUpAt;

    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private DispatchStatus status;

    @Column(name = "delivery_notes", columnDefinition = "TEXT")
    private String deliveryNotes;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    @Column(name = "assigned_quantity", nullable = false)
    private Integer assignedQuantity;

    @Column(name = "declined_at")
    private LocalDateTime declinedAt;
}