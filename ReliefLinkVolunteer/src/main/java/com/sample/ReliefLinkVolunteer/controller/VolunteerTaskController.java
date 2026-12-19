
package com.sample.ReliefLinkVolunteer.controller;

import java.util.List;

import org.apache.tomcat.util.descriptor.web.ContextService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.sample.ReliefLinkVolunteer.dto.TaskResponse;
import com.sample.ReliefLinkVolunteer.dto.TaskStatusUpdateRequest;
import com.sample.ReliefLinkVolunteer.service.VolunteerTaskService;

@RestController
@RequestMapping("/api/volunteers/tasks")
public class VolunteerTaskController {

    private final VolunteerTaskService taskService;

    public VolunteerTaskController(VolunteerTaskService taskService) {
        this.taskService = taskService;
    }

    // View All Assigned Tasks
    @GetMapping
    public ResponseEntity<List<TaskResponse>> getTasks(
            @AuthenticationPrincipal CustomUserDetails user) {

        return ResponseEntity.ok(
                taskService.getVolunteerTasks(user.getUserId()));
    }

    // View One Task
    @GetMapping("/{dispatchId}")
    public ResponseEntity<TaskResponse> getTask(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long dispatchId) {

        return ResponseEntity.ok(
                taskService.getTaskById(user.getUserId(), dispatchId));
    }

    // Accept Task
    @PutMapping("/{dispatchId}/accept")
    public ResponseEntity<TaskResponse> acceptTask(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long dispatchId) {

        return ResponseEntity.ok(
                taskService.acceptTask(user.getUserId(), dispatchId));
    }

    // Decline Task
    @PutMapping("/{dispatchId}/decline")
    public ResponseEntity<TaskResponse> declineTask(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long dispatchId) {

        return ResponseEntity.ok(
                taskService.declineTask(user.getUserId(), dispatchId));
    }

    // Update Pickup Status
    @PutMapping("/{dispatchId}/pickup")
    public ResponseEntity<TaskResponse> pickupTask(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long dispatchId) {

        return ResponseEntity.ok(
                taskService.pickupTask(user.getUserId(), dispatchId));
    }

    // Update Delivery Status
    @PutMapping("/{dispatchId}/deliver")
    public ResponseEntity<TaskResponse> deliverTask(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long dispatchId,
            @RequestBody(required = false)
            TaskStatusUpdateRequest request) {

        return ResponseEntity.ok(
                ContextService.deliverTask(
                        user.getUserId(), dispatchId, request));
    }

    // View Delivery History
    @GetMapping("/history")
    public ResponseEntity<List<TaskResponse>> getHistory(
            @AuthenticationPrincipal CustomUserDetails user) {

        return ResponseEntity.ok(
                taskService.getVolunteerHistory(user.getUserId()));
    }
}
