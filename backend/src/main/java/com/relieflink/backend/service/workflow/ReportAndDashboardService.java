package com.relieflink.backend.service.workflow;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.relieflink.backend.dto.common.SafetyNoticeResponse;
import com.relieflink.backend.dto.report.FulfilmentReportResponse;
import com.relieflink.backend.dto.report.RoleDashboardResponse;
import com.relieflink.backend.dto.report.SituationDashboardResponse;
import com.relieflink.backend.entity.AidNeed;
import com.relieflink.backend.entity.AidNeedStatus;
import com.relieflink.backend.entity.AllocationStatus;
import com.relieflink.backend.entity.CoordinatorVerificationStatus;
import com.relieflink.backend.entity.DeliveryProofStatus;
import com.relieflink.backend.entity.DispatchStatus;
import com.relieflink.backend.entity.OfferStatus;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.PartnerVerificationStatus;
import com.relieflink.backend.entity.PublicNeedSubmission;
import com.relieflink.backend.entity.ResourceOffer;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.SubmissionStatus;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.entity.VolunteerAvailabilityStatus;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.AllocationRepository;
import com.relieflink.backend.repository.CoordinatorApplicationRepository;
import com.relieflink.backend.repository.CoordinatorProfileRepository;
import com.relieflink.backend.repository.DeliveryProofRepository;
import com.relieflink.backend.repository.DispatchTaskRepository;
import com.relieflink.backend.repository.PartnerOrganizationRepository;
import com.relieflink.backend.repository.PublicNeedSubmissionRepository;
import com.relieflink.backend.repository.ResourceOfferRepository;
import com.relieflink.backend.repository.UserRepository;
import com.relieflink.backend.repository.VolunteerProfileRepository;
import com.relieflink.backend.security.SecurityUtils;

@Service
public class ReportAndDashboardService {

    private final AidNeedRepository aidNeedRepository;
    private final ResourceOfferRepository offerRepository;
    private final AllocationRepository allocationRepository;
    private final DispatchTaskRepository dispatchRepository;
    private final DeliveryProofRepository proofRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final CoordinatorApplicationRepository coordinatorAppRepository;
    private final CoordinatorProfileRepository coordinatorProfileRepository;
    private final PublicNeedSubmissionRepository submissionRepository;
    private final VolunteerProfileRepository volunteerRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;

    public ReportAndDashboardService(
            AidNeedRepository aidNeedRepository,
            ResourceOfferRepository offerRepository,
            AllocationRepository allocationRepository,
            DispatchTaskRepository dispatchRepository,
            DeliveryProofRepository proofRepository,
            PartnerOrganizationRepository partnerRepository,
            CoordinatorApplicationRepository coordinatorAppRepository,
            CoordinatorProfileRepository coordinatorProfileRepository,
            PublicNeedSubmissionRepository submissionRepository,
            VolunteerProfileRepository volunteerRepository,
            UserRepository userRepository,
            SecurityUtils securityUtils) {
        this.aidNeedRepository = aidNeedRepository;
        this.offerRepository = offerRepository;
        this.allocationRepository = allocationRepository;
        this.dispatchRepository = dispatchRepository;
        this.proofRepository = proofRepository;
        this.partnerRepository = partnerRepository;
        this.coordinatorAppRepository = coordinatorAppRepository;
        this.coordinatorProfileRepository = coordinatorProfileRepository;
        this.submissionRepository = submissionRepository;
        this.volunteerRepository = volunteerRepository;
        this.userRepository = userRepository;
        this.securityUtils = securityUtils;
    }

    @Transactional(readOnly = true)
    public FulfilmentReportResponse getFulfilmentReport(
            LocalDate fromDate, LocalDate toDate, String area, String category) {

        List<AidNeed> needs = aidNeedRepository.findAll().stream()
                .filter(n -> matchesDate(n.getCreatedAt(), fromDate, toDate))
                .filter(n -> matchesText(n.getArea(), area))
                .filter(n -> matchesText(n.getCategory(), category))
                .toList();

        List<PublicNeedSubmission> submissions = submissionRepository.findAll().stream()
                .filter(s -> matchesDate(s.getCreatedAt(), fromDate, toDate))
                .filter(s -> matchesText(s.getArea(), area))
                .filter(s -> matchesText(s.getCategory(), category))
                .toList();

        long submittedPublic = submissions.size();
        long approvedPublic = submissions.stream().filter(s -> s.getStatus() == SubmissionStatus.APPROVED).count();

        long verifiedNeeds = 0;
        long fulfilledNeeds = 0;
        long partiallyFulfilledNeeds = 0;
        long totalVerifiedDeliveredQty = 0;

        Map<Long, Long> allocatedByNeed = toSumMap(
                allocationRepository.sumActiveAllocatedQuantityGroupedByNeedId(AllocationStatus.cancelled));
        Map<Long, Long> verifiedByNeed = toSumMap(
                dispatchRepository.sumVerifiedDeliveredQuantityGroupedByNeedId(
                        DispatchStatus.delivered, DeliveryProofStatus.verified));

        Map<String, Bucket> buckets = new LinkedHashMap<>();
        for (AidNeed n : needs) {
            long allocated = allocatedByNeed.getOrDefault(n.getNeedId(), 0L);
            long verifiedDelivered = verifiedByNeed.getOrDefault(n.getNeedId(), 0L);

            totalVerifiedDeliveredQty += verifiedDelivered;
            if (n.getStatus() == AidNeedStatus.VERIFIED) verifiedNeeds++;
            if (n.getStatus() == AidNeedStatus.FULFILLED) fulfilledNeeds++;
            boolean isPartial = verifiedDelivered > 0 && verifiedDelivered < n.getQuantity();
            if (isPartial) partiallyFulfilledNeeds++;

            String key = (n.getArea() + "|" + n.getCategory() + "|" + n.getUnit()).toLowerCase();
            Bucket b = buckets.computeIfAbsent(key, k -> new Bucket(n.getArea(), n.getCategory(), n.getUnit()));
            b.needCount++;
            b.requestedQty += n.getQuantity();
            b.allocatedQty += allocated;
            b.verifiedDeliveredQty += verifiedDelivered;
            if (n.getStatus() == AidNeedStatus.FULFILLED) b.fulfilledCount++;
            if (isPartial) b.partialCount++;
            b.statusCounts.merge(n.getStatus().name(), 1L, Long::sum);
        }

        List<FulfilmentReportResponse.AreaCategoryMetric> metrics = buckets.values().stream()
                .map(b -> new FulfilmentReportResponse.AreaCategoryMetric(
                        b.area, b.category, b.unit, b.needCount, b.requestedQty, b.allocatedQty,
                        b.verifiedDeliveredQty, b.fulfilledCount, b.partialCount, b.statusCounts))
                .toList();

        FulfilmentReportResponse.EventCounts counts = new FulfilmentReportResponse.EventCounts(
                submittedPublic,
                approvedPublic,
                needs.size(),
                verifiedNeeds,
                partiallyFulfilledNeeds,
                fulfilledNeeds,
                allocationRepository.countByStatusNot(AllocationStatus.cancelled),
                allocationRepository.countByStatus(AllocationStatus.completed),
                proofRepository.countByVerificationStatus(DeliveryProofStatus.verified),
                proofRepository.countByVerificationStatus(DeliveryProofStatus.pending),
                totalVerifiedDeliveredQty
        );

        String methodology = "Metrics count only recorded platform events and verified delivery proofs. "
                + "Submitted, approved, verified, and fulfilled states are reported distinctly; "
                + "no external societal or environmental outcomes are inferred from application records alone.";

        return new FulfilmentReportResponse(
                SafetyNoticeResponse.defaultNotice(), fromDate, toDate, area, category, counts, metrics, methodology);
    }

    @Transactional(readOnly = true)
    public String exportFulfilmentCsv(LocalDate fromDate, LocalDate toDate, String area, String category) {
        FulfilmentReportResponse report = getFulfilmentReport(fromDate, toDate, area, category);
        StringBuilder csv = new StringBuilder();
        csv.append("Area,Category,Unit,NeedCount,RequestedQty,AllocatedQty,VerifiedDeliveredQty,FulfilledCount,PartiallyFulfilledCount\n");
        for (FulfilmentReportResponse.AreaCategoryMetric m : report.byAreaAndCategory()) {
            csv.append(csvCell(m.area())).append(',')
                    .append(csvCell(m.category())).append(',')
                    .append(csvCell(m.unit())).append(',')
                    .append(m.needCount()).append(',')
                    .append(m.requestedQuantity()).append(',')
                    .append(m.allocatedQuantity()).append(',')
                    .append(m.verifiedDeliveredQuantity()).append(',')
                    .append(m.fulfilledCount()).append(',')
                    .append(m.partiallyFulfilledCount())
                    .append('\n');
        }
        return csv.toString();
    }

    @Transactional(readOnly = true)
    public SituationDashboardResponse getSituationDashboard() {
        List<AidNeed> allNeeds = aidNeedRepository.findAll();
        List<ResourceOffer> activeOffers = offerRepository.findAll().stream()
                .filter(o -> o.getStatus() == OfferStatus.ACTIVE)
                .toList();

        long pendingNeeds = 0;
        long verifiedNeeds = 0;
        long partiallyFulfilled = 0;
        long fulfilledNeeds = 0;
        Map<String, Long> byUrgency = new LinkedHashMap<>();
        Map<String, long[]> byCategory = new LinkedHashMap<>();
        Map<String, String> categoryLabel = new LinkedHashMap<>();

        Map<Long, Long> verifiedByNeed = toSumMap(
                dispatchRepository.sumVerifiedDeliveredQuantityGroupedByNeedId(
                        DispatchStatus.delivered, DeliveryProofStatus.verified));
        Map<Long, Long> allocatedByOffer = toSumMap(
                allocationRepository.sumActiveAllocatedQuantityGroupedByOfferId(AllocationStatus.cancelled));

        for (AidNeed n : allNeeds) {
            if (n.getStatus() == AidNeedStatus.CANCELLED) {
                continue;
            }
            if (n.getStatus() == AidNeedStatus.PENDING) pendingNeeds++;
            if (n.getStatus() == AidNeedStatus.VERIFIED) verifiedNeeds++;
            if (n.getStatus() == AidNeedStatus.FULFILLED) fulfilledNeeds++;

            long verifiedDelivered = verifiedByNeed.getOrDefault(n.getNeedId(), 0L);
            if (verifiedDelivered > 0 && verifiedDelivered < n.getQuantity()) {
                partiallyFulfilled++;
            }
            if (n.getStatus() == AidNeedStatus.PENDING || n.getStatus() == AidNeedStatus.VERIFIED) {
                byUrgency.merge(n.getUrgency().name(), 1L, Long::sum);
            }

            String key = n.getCategory().trim().toLowerCase();
            categoryLabel.putIfAbsent(key, n.getCategory().trim());
            long[] stats = byCategory.computeIfAbsent(key, k -> new long[]{0L, 0L, 0L});
            if (n.getStatus() == AidNeedStatus.PENDING || n.getStatus() == AidNeedStatus.VERIFIED) {
                stats[0] += n.getQuantity();
            }
            stats[2] += verifiedDelivered;
        }

        long totalOfferRemaining = 0;
        for (ResourceOffer o : activeOffers) {
            long allocated = allocatedByOffer.getOrDefault(o.getOfferId(), 0L);
            long remaining = Math.max(0L, o.getAvailableQuantity() - allocated);
            totalOfferRemaining += remaining;

            String key = o.getCategory().trim().toLowerCase();
            categoryLabel.putIfAbsent(key, o.getCategory().trim());
            long[] stats = byCategory.computeIfAbsent(key, k -> new long[]{0L, 0L, 0L});
            stats[1] += remaining;
        }

        List<SituationDashboardResponse.CategorySnapshot> snapshots = byCategory.entrySet().stream()
                .map(e -> new SituationDashboardResponse.CategorySnapshot(
                        categoryLabel.get(e.getKey()), e.getValue()[0], e.getValue()[1], e.getValue()[2]))
                .toList();

        long overdueCount = dispatchRepository.countOverdueDispatches(
                DispatchStatus.pending, DispatchStatus.accepted, DispatchStatus.picked_up, LocalDateTime.now());

        return new SituationDashboardResponse(
                SafetyNoticeResponse.defaultNotice(),
                pendingNeeds + verifiedNeeds,
                pendingNeeds,
                verifiedNeeds,
                partiallyFulfilled,
                fulfilledNeeds,
                activeOffers.size(),
                totalOfferRemaining,
                allocationRepository.countByStatusNot(AllocationStatus.cancelled),
                overdueCount,
                partnerRepository.countByVerificationStatus(PartnerVerificationStatus.PENDING),
                coordinatorAppRepository.countByVerificationStatus(CoordinatorVerificationStatus.PENDING),
                submissionRepository.countByStatus(SubmissionStatus.PENDING),
                proofRepository.countByVerificationStatus(DeliveryProofStatus.pending),
                byUrgency,
                snapshots
        );
    }

    @Transactional(readOnly = true)
    public RoleDashboardResponse getMyRoleDashboard() {
        User user = securityUtils.getCurrentUser();
        Map<String, Object> metrics = new LinkedHashMap<>();

        switch (user.getRole()) {
            case ADMIN -> {
                metrics.put("totalUsers", userRepository.count());
                metrics.put("pendingPartnerVerifications",
                        partnerRepository.countByVerificationStatus(PartnerVerificationStatus.PENDING));
                metrics.put("verifiedPartners",
                        partnerRepository.countByVerificationStatus(PartnerVerificationStatus.VERIFIED));
                metrics.put("pendingCoordinatorApplications",
                        coordinatorAppRepository.countByVerificationStatus(CoordinatorVerificationStatus.PENDING));
                metrics.put("availableVolunteers",
                        volunteerRepository.countByAvailabilityStatus(VolunteerAvailabilityStatus.AVAILABLE));
                metrics.put("pendingPublicSubmissions",
                        submissionRepository.countByStatus(SubmissionStatus.PENDING));
                metrics.put("pendingDeliveryProofs",
                        proofRepository.countByVerificationStatus(DeliveryProofStatus.pending));
            }
            case PARTNER -> {
                PartnerOrganization org = partnerRepository.findByOwner_UserId(user.getUserId()).orElse(null);
                if (org == null) {
                    metrics.put("organizationRegistered", false);
                } else {
                    metrics.put("organizationRegistered", true);
                    metrics.put("partnerId", org.getPartnerId());
                    metrics.put("organizationName", org.getOrganizationName());
                    metrics.put("verificationStatus", org.getVerificationStatus());
                    metrics.put("totalOffers", offerRepository.countByPartner_PartnerId(org.getPartnerId()));
                    metrics.put("activeOffers",
                            offerRepository.countByPartner_PartnerIdAndStatus(org.getPartnerId(), OfferStatus.ACTIVE));
                    metrics.put("allocationsAgainstOffers",
                            allocationRepository.countByOffer_Partner_PartnerId(org.getPartnerId()));
                }
            }
            case COORDINATOR -> {
                coordinatorProfileRepository.findByUser_UserId(user.getUserId())
                        .ifPresent(cp -> metrics.put("assignedRegion", cp.getServiceArea()));
                metrics.put("needsCreatedByMe", aidNeedRepository.countByCreatedBy_UserId(user.getUserId()));
                metrics.put("allocationsCreatedByMe", allocationRepository.countByCreatedBy_UserId(user.getUserId()));
                metrics.put("pendingPublicSubmissions",
                        submissionRepository.countByStatus(SubmissionStatus.PENDING));
                metrics.put("pendingNeeds", aidNeedRepository.countByStatus(AidNeedStatus.PENDING));
                metrics.put("verifiedNeeds", aidNeedRepository.countByStatus(AidNeedStatus.VERIFIED));
                metrics.put("pendingDeliveryProofs",
                        proofRepository.countByVerificationStatus(DeliveryProofStatus.pending));
                metrics.put("overdueDispatches", dispatchRepository.countOverdueDispatches(
                        DispatchStatus.pending, DispatchStatus.accepted, DispatchStatus.picked_up, LocalDateTime.now()));
            }
            case VOLUNTEER -> {
                metrics.put("totalAssignedTasks", dispatchRepository.countByVolunteer_User_UserId(user.getUserId()));
                metrics.put("pendingTasks",
                        dispatchRepository.countByVolunteer_User_UserIdAndStatus(user.getUserId(), DispatchStatus.pending));
                metrics.put("acceptedTasks",
                        dispatchRepository.countByVolunteer_User_UserIdAndStatus(user.getUserId(), DispatchStatus.accepted));
                metrics.put("pickedUpTasks",
                        dispatchRepository.countByVolunteer_User_UserIdAndStatus(user.getUserId(), DispatchStatus.picked_up));
                metrics.put("deliveredTasks",
                        dispatchRepository.countByVolunteer_User_UserIdAndStatus(user.getUserId(), DispatchStatus.delivered));
                volunteerRepository.findByUser_UserId(user.getUserId())
                        .ifPresent(vp -> metrics.put("availabilityStatus", vp.getAvailabilityStatus()));
            }
        }

        return new RoleDashboardResponse(
                SafetyNoticeResponse.defaultNotice(),
                user.getRole(),
                user.getUserId(),
                user.getFullName(),
                metrics
        );
    }

    private Map<Long, Long> toSumMap(List<Object[]> rows) {
        Map<Long, Long> result = new LinkedHashMap<>();
        if (rows == null) {
            return result;
        }
        for (Object[] row : rows) {
            if (row != null && row.length >= 2 && row[0] instanceof Number id && row[1] instanceof Number sum) {
                result.put(id.longValue(), sum.longValue());
            }
        }
        return result;
    }

    private boolean matchesDate(LocalDateTime ts, LocalDate from, LocalDate to) {
        if (ts == null) {
            return from == null && to == null;
        }
        LocalDate d = ts.toLocalDate();
        if (from != null && d.isBefore(from)) return false;
        if (to != null && d.isAfter(to)) return false;
        return true;
    }

    private boolean matchesText(String value, String filter) {
        if (filter == null || filter.isBlank()) return true;
        return value != null && value.toLowerCase().contains(filter.trim().toLowerCase());
    }

    /**
     * Neutralize spreadsheet formula injection and escape CSV values safely.
     */
    private String csvCell(String raw) {
        if (raw == null) return "\"\"";
        String val = raw;
        if (!val.isEmpty()) {
            char first = val.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                val = "'" + val;
            }
        }
        return "\"" + val.replace("\"", "\"\"") + "\"";
    }

    private static class Bucket {
        final String area;
        final String category;
        final String unit;
        long needCount;
        long requestedQty;
        long allocatedQty;
        long verifiedDeliveredQty;
        long fulfilledCount;
        long partialCount;
        final Map<String, Long> statusCounts = new LinkedHashMap<>();

        Bucket(String area, String category, String unit) {
            this.area = area;
            this.category = category;
            this.unit = unit;
        }
    }
}
