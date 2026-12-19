package com.sample.ReliefLinkVolunteer.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sample.ReliefLinkVolunteer.entity.Allocation;

public interface AllocationRepository
        extends JpaRepository<Allocation, Long> {

}