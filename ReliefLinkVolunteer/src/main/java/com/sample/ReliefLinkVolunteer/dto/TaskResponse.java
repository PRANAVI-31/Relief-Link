package com.sample.ReliefLinkVolunteer.dto;

import java.time.LocalDateTime;

import com.sample.ReliefLinkVolunteer.enums.DispatchStatus;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TaskResponse {

    private Long dispatchId;

    private Long allocationId;

    private Integer assignedQuantity;

    private DispatchStatus status;

    private LocalDateTime plannedAt;

    private LocalDateTime acceptedAt;

    private LocalDateTime pickedUpAt;

    private LocalDateTime deliveredAt;

    private String deliveryNotes;
}