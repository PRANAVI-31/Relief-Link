
package com.sample.ReliefLinkVolunteer.service;

import java.util.List;

import com.sample.ReliefLinkVolunteer.dto.TaskResponse;
import com.sample.ReliefLinkVolunteer.dto.TaskStatusUpdateRequest;

public interface VolunteerTaskService {

    List<TaskResponse> getVolunteerTasks(Long userId);

    TaskResponse getTaskById(Long userId, Long dispatchId);

    TaskResponse acceptTask(Long userId, Long dispatchId);

    TaskResponse declineTask(Long userId, Long dispatchId);

    TaskResponse pickupTask(Long userId, Long dispatchId);

    TaskResponse deliverTask(
            Long userId,
            Long dispatchId,
            TaskStatusUpdateRequest request);

    List<TaskResponse> getVolunteerHistory(Long userId);
}
