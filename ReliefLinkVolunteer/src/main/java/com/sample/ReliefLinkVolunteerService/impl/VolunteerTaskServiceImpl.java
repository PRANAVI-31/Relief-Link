
package com.sample.ReliefLinkVolunteer.service.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.ReliefLinkVolunteer.dto.TaskResponse;
import com.sample.ReliefLinkVolunteer.dto.TaskStatusUpdateRequest;
import com.sample.ReliefLinkVolunteer.entity.DispatchTask;
import com.sample.ReliefLinkVolunteer.enums.DispatchStatus;
import com.sample.ReliefLinkVolunteer.exception.InvalidTaskStatusException;
import com.sample.ReliefLinkVolunteer.exception.ResourceNotFoundException;
import com.sample.ReliefLinkVolunteer.repository.DispatchTaskRepository;
import com.sample.ReliefLinkVolunteer.service.VolunteerTaskService;

@Service
public class VolunteerTaskServiceImpl implements VolunteerTaskService {

    private final DispatchTaskRepository taskRepository;

    public VolunteerTaskServiceImpl(
            DispatchTaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Override
    public List<TaskResponse> getVolunteerTasks(Long userId) {

        return taskRepository.findByVolunteerId(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public TaskResponse getTaskById(
            Long userId, Long dispatchId) {

        DispatchTask task = getOwnedTask(userId, dispatchId);

        return mapToResponse(task);
    }

    @Override
    @Transactional
    public TaskResponse acceptTask(
            Long userId, Long dispatchId) {

        DispatchTask task = getOwnedTask(userId, dispatchId);

        checkStatus(task, DispatchStatus.pending);

        task.setStatus(DispatchStatus.accepted);
        task.setAcceptedAt(LocalDateTime.now());

        return mapToResponse(taskRepository.save(task));
    }

    @Override
    @Transactional
    public TaskResponse declineTask(
            Long userId, Long dispatchId) {

        DispatchTask task = getOwnedTask(userId, dispatchId);

        checkStatus(task, DispatchStatus.pending);

        task.setStatus(DispatchStatus.declined);
        task.setDeclinedAt(LocalDateTime.now());

        return mapToResponse(taskRepository.save(task));
    }

    @Override
    @Transactional
    public TaskResponse pickupTask(
            Long userId, Long dispatchId) {

        DispatchTask task = getOwnedTask(userId, dispatchId);

        checkStatus(task, DispatchStatus.accepted);

        task.setStatus(DispatchStatus.picked_up);
        task.setPickedUpAt(LocalDateTime.now());

        return mapToResponse(taskRepository.save(task));
    }

    @Override
    @Transactional
    public TaskResponse deliverTask(
            Long userId,
            Long dispatchId,
            TaskStatusUpdateRequest request) {

        DispatchTask task = getOwnedTask(userId, dispatchId);

        checkStatus(task, DispatchStatus.picked_up);

        task.setStatus(DispatchStatus.delivered);
        task.setDeliveredAt(LocalDateTime.now());

        if (request != null) {
            task.setDeliveryNotes(request.getDeliveryNotes());
        }

        return mapToResponse(taskRepository.save(task));
    }

    @Override
    public List<TaskResponse> getVolunteerHistory(Long userId) {

        return taskRepository.findByVolunteerId(userId)
                .stream()
                .filter(task ->
                        task.getStatus() == DispatchStatus.delivered
                        || task.getStatus() == DispatchStatus.declined
                        || task.getStatus() == DispatchStatus.cancelled)
                .map(this::mapToResponse)
                .toList();
    }

    private DispatchTask getOwnedTask(
            Long userId, Long dispatchId) {

        return taskRepository
                .findByDispatchIdAndVolunteerId(dispatchId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Task not found for this volunteer"));
    }

    private void checkStatus(
            DispatchTask task,
            DispatchStatus expectedStatus) {

        if (task.getStatus() != expectedStatus) {
            throw new InvalidTaskStatusException(
                    "This operation is not allowed for task status: "
                    + task.getStatus());
        }
    }

    private TaskResponse mapToResponse(DispatchTask task) {

        TaskResponse response = new TaskResponse();

        response.setDispatchId(task.getDispatchId());
        response.setAllocationId(task.getAllocationId());
        response.setAssignedQuantity(task.getAssignedQuantity());
        response.setStatus(task.getStatus());
        response.setPlannedAt(task.getPlannedAt());
        response.setAcceptedAt(task.getAcceptedAt());
        response.setPickedUpAt(task.getPickedUpAt());
        response.setDeliveredAt(task.getDeliveredAt());
        response.setDeliveryNotes(task.getDeliveryNotes());

        return response;
    }
}
