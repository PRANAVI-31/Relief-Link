
package com.sample.ReliefLinkVolunteer.service;

import com.sample.ReliefLinkVolunteer.dto.VolunteerRegistrationRequest;
import com.sample.ReliefLinkVolunteer.dto.VolunteerProfileResponse;
import com.sample.ReliefLinkVolunteer.dto.VolunteerProfileUpdateRequest;

public interface VolunteerService {

    VolunteerProfileResponse registerVolunteer(
            VolunteerRegistrationRequest request);

    VolunteerProfileResponse getVolunteerProfile(Long userId);

    VolunteerProfileResponse updateVolunteerProfile(
            Long userId,
            VolunteerProfileUpdateRequest request);

    VolunteerProfileResponse updateAvailability(
            Long userId,
            String availability);
}
