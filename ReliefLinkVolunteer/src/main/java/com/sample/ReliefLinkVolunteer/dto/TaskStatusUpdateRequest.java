package com.sample.ReliefLinkVolunteer.dto;

import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TaskStatusUpdateRequest {

    @Size(max = 2000, message = "Delivery notes are too long")
    private String deliveryNotes;
}