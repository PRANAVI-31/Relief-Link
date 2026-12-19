
package com.sample.ReliefLinkVolunteer.service;

import java.util.List;

import com.sample.ReliefLinkVolunteer.dto.DeliveryProofRequest;
import com.sample.ReliefLinkVolunteer.entity.DeliveryProof;

public interface DeliveryProofService {

    DeliveryProof submitProof(
            Long userId,
            Long dispatchId,
            DeliveryProofRequest request);

    List<DeliveryProof> getProofs(
            Long userId,
            Long dispatchId);
}
