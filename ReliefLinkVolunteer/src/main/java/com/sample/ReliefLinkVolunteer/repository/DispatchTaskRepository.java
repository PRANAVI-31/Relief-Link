package com.sample.ReliefLinkVolunteer.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sample.ReliefLinkVolunteer.entity.DispatchTask;
import com.sample.ReliefLinkVolunteer.enums.DispatchStatus;

public interface DispatchTaskRepository
        extends JpaRepository<DispatchTask, Long> {

    List<DispatchTask> findByVolunteerId(Long volunteerId);

    List<DispatchTask> findByVolunteerIdAndStatus(
            Long volunteerId,
            DispatchStatus status
    );

    Optional<DispatchTask> findByDispatchIdAndVolunteerId(
            Long dispatchId,
            Long volunteerId
    );

	Object countByVolunteerIdAndStatus(Long userId, DispatchStatus accepted);
}