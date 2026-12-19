
package com.sample.ReliefLinkVolunteer.service.impl;

import java.net.URI;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sample.ReliefLinkVolunteer.dto.DeliveryProofRequest;
import com.sample.ReliefLinkVolunteer.entity.DeliveryProof;
import com.sample.ReliefLinkVolunteer.entity.DispatchTask;
import com.sample.ReliefLinkVolunteer.enums.DispatchStatus;
import com.sample.ReliefLinkVolunteer.enums.ProofVerificationStatus;
import com.sample.ReliefLinkVolunteer.exception.InvalidTaskStatusException;
import com.sample.ReliefLinkVolunteer.exception.ResourceNotFoundException;
import com.sample.ReliefLinkVolunteer.repository.DeliveryProofRepository;
import com.sample.ReliefLinkVolunteer.repository.DispatchTaskRepository;
import com.sample.ReliefLinkVolunteer.service.DeliveryProofService;

@Service
public class DeliveryProofServiceImpl implements DeliveryProofService {

    private final DeliveryProofRepository proofRepository;
    private final DispatchTaskRepository taskRepository;

    public DeliveryProofServiceImpl(
            DeliveryProofRepository proofRepository,
            DispatchTaskRepository taskRepository) {

        this.proofRepository = proofRepository;
        this.taskRepository = taskRepository;
    }

    @Override
    @Transactional
    public DeliveryProof submitProof(
            Long userId,
            Long dispatchId,
            DeliveryProofRequest request) {

        DispatchTask task = taskRepository
                .findByDispatchIdAndVolunteerId(dispatchId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Task not found for this volunteer"));

        if (task.getStatus() != DispatchStatus.delivered) {
            throw new InvalidTaskStatusException(
                    "Delivery proof can only be submitted after delivery");
        }

        String proofUrl = request.getProofUrl();

        try {
            URI uri = URI.create(proofUrl);

            if (!"https".equalsIgnoreCase(uri.getScheme())
                    && !"http".equalsIgnoreCase(uri.getScheme())) {
                throw new IllegalArgumentException();
            }

            if (uri.getHost() == null) {
                throw new IllegalArgumentException();
            }

        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException(
                    "Please provide a valid HTTP or HTTPS proof URL");
        }

        DeliveryProof proof = new DeliveryProof();

        proof.setDispatchId(dispatchId);
        proof.setProofUrl(proofUrl);
        proof.setVerificationStatus(
                ProofVerificationStatus.pending);

        return proofRepository.save(proof);
    }

    @Override
    public List<DeliveryProof> getProofs(
            Long userId,
            Long dispatchId) {

        taskRepository
                .findByDispatchIdAndVolunteerId(dispatchId, userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Task not found for this volunteer"));

        return proofRepository.findByDispatchId(dispatchId);
    }
}
