
package com.sample.ReliefLinkVolunteer.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.sample.ReliefLinkVolunteer.dto.VolunteerDashboardResponse;
import com.sample.ReliefLinkVolunteer.enums.DispatchStatus;
import com.sample.ReliefLinkVolunteer.repository.DispatchTaskRepository;
import com.sample.ReliefLinkVolunteer.security.CustomUserDetails;

@RestController
@RequestMapping("/api/volunteers/dashboard")
public class VolunteerDashboardController {

    private final DispatchTaskRepository taskRepository;

    public VolunteerDashboardController(
            DispatchTaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @GetMapping
    public ResponseEntity<VolunteerDashboardResponse> getDashboard(
            @AuthenticationPrincipal CustomUserDetails user) {

        Long userId = user.getUserId();

        VolunteerDashboardResponse response =
                new VolunteerDashboardResponse();

        response.setTotalTasks(
                taskRepository.countByVolunteerId(userId));

        response.setPendingTasks(
                taskRepository.countByVolunteerIdAndStatus(
                        userId, DispatchStatus.pending));

        response.setAcceptedTasks(
                taskRepository.countByVolunteerIdAndStatus(
                        userId, DispatchStatus.accepted));

        response.setDeliveredTasks(
                taskRepository.countByVolunteerIdAndStatus(
                        userId, DispatchStatus.delivered));

        response.setDeclinedTasks(
                taskRepository.countByVolunteerIdAndStatus(
                        userId, DispatchStatus.declined));

        return ResponseEntity.ok(response);
    }
}
