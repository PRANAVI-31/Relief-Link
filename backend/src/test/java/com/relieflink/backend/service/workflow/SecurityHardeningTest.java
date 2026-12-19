package com.relieflink.backend.service.workflow;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.relieflink.backend.dto.auth.RegisterRequest;
import com.relieflink.backend.dto.coordinator.CoordinatorApplicationReviewRequest;
import com.relieflink.backend.dto.submission.PublicNeedSubmissionReviewRequest;
import com.relieflink.backend.entity.CoordinatorApplication;
import com.relieflink.backend.entity.CoordinatorVerificationStatus;
import com.relieflink.backend.entity.PartnerDocumentType;
import com.relieflink.backend.entity.PartnerOrganization;
import com.relieflink.backend.entity.PublicNeedSubmission;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.SubmissionStatus;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.BadRequestException;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.repository.AidNeedRepository;
import com.relieflink.backend.repository.CoordinatorApplicationRepository;
import com.relieflink.backend.repository.CoordinatorProfileRepository;
import com.relieflink.backend.repository.PartnerDocumentRepository;
import com.relieflink.backend.repository.PartnerOrganizationRepository;
import com.relieflink.backend.repository.PartnerVerificationReviewRepository;
import com.relieflink.backend.repository.PublicNeedSubmissionRepository;
import com.relieflink.backend.repository.UserRepository;
import com.relieflink.backend.security.JwtService;
import com.relieflink.backend.security.RateLimitFilter;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.servlet.FilterChain;
import tools.jackson.databind.ObjectMapper;

@ExtendWith(MockitoExtension.class)
class SecurityHardeningTest {

    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock AuthenticationManager authenticationManager;
    @Mock JwtService jwtService;
    @Mock SecurityUtils securityUtils;
    @Mock AuditTrailService auditTrailService;
    @Mock CoordinatorProfileRepository coordinatorProfileRepository;
    @Mock CoordinatorApplicationRepository coordinatorApplicationRepository;
    @Mock com.relieflink.backend.repository.VolunteerProfileRepository volunteerProfileRepository;
    @Mock com.relieflink.backend.repository.VolunteerApplicationRepository volunteerApplicationRepository;
    @Mock DocumentStorageService documentStorageService;
    @Mock PartnerOrganizationRepository partnerRepository;
    @Mock PartnerVerificationReviewRepository partnerReviewRepository;
    @Mock PartnerDocumentRepository partnerDocumentRepository;
    @Mock PublicNeedSubmissionRepository submissionRepository;
    @Mock AidNeedRepository aidNeedRepository;

    @TempDir
    Path tempDir;

    @Test
    void volunteerCannotSubmitCoordinatorApplication() {
        CoordinatorWorkflowService service = new CoordinatorWorkflowService(
                coordinatorProfileRepository, coordinatorApplicationRepository, partnerRepository,
                userRepository, documentStorageService, securityUtils, auditTrailService);

        User vol = new User();
        vol.setUserId(4L);
        vol.setRole(Role.VOLUNTEER);

        when(securityUtils.getCurrentUser()).thenReturn(vol);

        assertThrows(ConflictException.class, service::submitApplication);
        verify(coordinatorApplicationRepository, never()).save(any());
    }

    @Test
    void coordinatorRegistrationStartsInactiveWithPendingApplication() {
        AuthService authService = new AuthService(
                userRepository, coordinatorApplicationRepository, coordinatorProfileRepository,
                volunteerProfileRepository, volunteerApplicationRepository, documentStorageService, passwordEncoder,
                authenticationManager, jwtService, securityUtils, auditTrailService);

        RegisterRequest req = new RegisterRequest(
                "Alice", "alice@example.org", "9000000000", "StrongPass1!", Role.COORDINATOR);

        when(userRepository.existsByEmail("alice@example.org")).thenReturn(false);
        when(passwordEncoder.encode("StrongPass1!")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setUserId(50L);
            return u;
        });
        when(coordinatorApplicationRepository.save(any(CoordinatorApplication.class))).thenAnswer(inv -> {
            CoordinatorApplication app = inv.getArgument(0);
            app.setApplicationId(7L);
            return app;
        });

        var res = authService.register(req);
        assertEquals(Role.COORDINATOR, res.user().role());
        assertEquals(com.relieflink.backend.entity.AccountStatus.INACTIVE, res.user().accountStatus());
        assertNull(res.token());
        assertTrue(res.approvalRequired());
        verify(coordinatorApplicationRepository).save(any(CoordinatorApplication.class));
        verify(jwtService, never()).generateToken(any());
    }

    @Test
    void volunteerRegistrationStartsInactiveWithoutToken() {
        AuthService authService = new AuthService(
                userRepository, coordinatorApplicationRepository, coordinatorProfileRepository,
                volunteerProfileRepository, volunteerApplicationRepository, documentStorageService, passwordEncoder,
                authenticationManager, jwtService, securityUtils, auditTrailService);

        RegisterRequest req = new RegisterRequest(
                "Sam", "sam@example.org", "9000000002", "StrongPass1!", Role.VOLUNTEER);

        when(userRepository.existsByEmail("sam@example.org")).thenReturn(false);
        when(passwordEncoder.encode("StrongPass1!")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setUserId(51L);
            return u;
        });
        when(volunteerApplicationRepository.save(any(com.relieflink.backend.entity.VolunteerApplication.class)))
                .thenAnswer(inv -> {
                    com.relieflink.backend.entity.VolunteerApplication app = inv.getArgument(0);
                    app.setApplicationId(8L);
                    return app;
                });

        var res = authService.register(req);
        assertEquals(Role.VOLUNTEER, res.user().role());
        assertEquals(com.relieflink.backend.entity.AccountStatus.INACTIVE, res.user().accountStatus());
        assertNull(res.token());
        assertTrue(res.approvalRequired());
        verify(jwtService, never()).generateToken(any());
    }

    @Test
    void partnerRegistrationAllowsOnboardingWithToken() {
        AuthService authService = new AuthService(
                userRepository, coordinatorApplicationRepository, coordinatorProfileRepository,
                volunteerProfileRepository, volunteerApplicationRepository, documentStorageService, passwordEncoder,
                authenticationManager, jwtService, securityUtils, auditTrailService);

        RegisterRequest req = new RegisterRequest(
                "Org", "org@example.org", "9000000003", "StrongPass1!", Role.PARTNER);

        when(userRepository.existsByEmail("org@example.org")).thenReturn(false);
        when(passwordEncoder.encode("StrongPass1!")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setUserId(52L);
            return u;
        });
        when(jwtService.generateToken(any())).thenReturn("partner-token");
        when(jwtService.getExpirationMs()).thenReturn(3600L);

        var res = authService.register(req);
        assertEquals(Role.PARTNER, res.user().role());
        assertEquals(com.relieflink.backend.entity.AccountStatus.ACTIVE, res.user().accountStatus());
        assertEquals("partner-token", res.token());
        assertFalse(res.approvalRequired());
    }

    @Test
    void adminSelfRegistrationIsBlocked() {
        AuthService authService = new AuthService(
                userRepository, coordinatorApplicationRepository, coordinatorProfileRepository,
                volunteerProfileRepository, volunteerApplicationRepository, documentStorageService, passwordEncoder,
                authenticationManager, jwtService, securityUtils, auditTrailService);

        RegisterRequest req = new RegisterRequest(
                "Bob", "bob@example.org", "9000000001", "StrongPass1!", Role.ADMIN);

        assertThrows(ForbiddenException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any());
    }

    @Test
    void coordinatorApplicationCannotBeReReviewed() {
        CoordinatorWorkflowService service = new CoordinatorWorkflowService(
                coordinatorProfileRepository, coordinatorApplicationRepository, partnerRepository,
                userRepository, documentStorageService, securityUtils, auditTrailService);

        User admin = new User();
        admin.setUserId(1L);
        admin.setRole(Role.ADMIN);

        CoordinatorApplication app = new CoordinatorApplication();
        app.setApplicationId(5L);
        app.setVerificationStatus(CoordinatorVerificationStatus.APPROVED);

        when(securityUtils.getCurrentUser()).thenReturn(admin);
        when(coordinatorApplicationRepository.findById(5L)).thenReturn(Optional.of(app));

        assertThrows(ConflictException.class, () -> service.reviewApplication(
                5L, new CoordinatorApplicationReviewRequest(CoordinatorVerificationStatus.REJECTED, "Too late", null)));
    }

    @Test
    void partnerDocumentUploadRejectsSpoofedMimeMagicBytes() {
        PartnerWorkflowService service = new PartnerWorkflowService(
                partnerRepository, partnerReviewRepository, partnerDocumentRepository,
                securityUtils, auditTrailService, tempDir.toString());

        User owner = new User();
        owner.setUserId(10L);
        owner.setRole(Role.PARTNER);

        PartnerOrganization org = new PartnerOrganization();
        org.setPartnerId(20L);
        org.setOwner(owner);

        MockMultipartFile spoofedPdf = new MockMultipartFile(
                "file", "fake.pdf", "application/pdf", "not a real pdf".getBytes(StandardCharsets.UTF_8));

        when(securityUtils.getCurrentUser()).thenReturn(owner);
        when(partnerRepository.findById(20L)).thenReturn(Optional.of(org));

        assertThrows(BadRequestException.class, () -> service.uploadDocument(
                20L, PartnerDocumentType.NGO_REGISTRATION_CERTIFICATE, "fake.pdf", "123", "Gov", spoofedPdf));
        verify(partnerDocumentRepository, never()).save(any());
    }

    @Test
    void coordinatorMultipartRegistrationRequiresDocument() {
        AuthService authService = new AuthService(
                userRepository, coordinatorApplicationRepository, coordinatorProfileRepository,
                volunteerProfileRepository, volunteerApplicationRepository, documentStorageService, passwordEncoder,
                authenticationManager, jwtService, securityUtils, auditTrailService);

        when(userRepository.existsByEmail("coord.doc@example.org")).thenReturn(false);

        assertThrows(BadRequestException.class, () -> authService.registerWithDetails(
                "Nina", "coord.doc@example.org", "9000000010", "StrongPass1!", Role.COORDINATOR,
                "Field Ops", "Lead", "ID-1", "Central",
                null, null, null, null, null, null, null, null, null, null,
                null));
        verify(userRepository, never()).save(any());
    }

    @Test
    void aadhaarValidationRequires12Digits() {
        assertEquals("123456789012",
                VolunteerWorkflowService.normalizeAndValidateIdProof("AADHAAR", "1234 5678 9012"));
        assertThrows(BadRequestException.class,
                () -> VolunteerWorkflowService.normalizeAndValidateIdProof("AADHAAR", "12345"));
    }

    @Test
    void rejectedSubmissionCannotBeReviewedAgain() {
        PublicNeedSubmissionWorkflowService service = new PublicNeedSubmissionWorkflowService(
                submissionRepository, aidNeedRepository, securityUtils, auditTrailService);

        User coord = new User();
        coord.setUserId(3L);
        coord.setRole(Role.COORDINATOR);

        PublicNeedSubmission sub = new PublicNeedSubmission();
        sub.setSubmissionId(15L);
        sub.setStatus(SubmissionStatus.REJECTED);

        when(securityUtils.getCurrentUser()).thenReturn(coord);
        when(submissionRepository.findById(15L)).thenReturn(Optional.of(sub));

        assertThrows(ConflictException.class, () -> service.reviewSubmission(
                15L, new PublicNeedSubmissionReviewRequest(SubmissionStatus.APPROVED, "override", null)));
    }

    @Test
    void rateLimitFilterReturns429AfterThreshold() throws Exception {
        RateLimitFilter filter = new RateLimitFilter(true, 1, 20, 10, false, new ObjectMapper());
        FilterChain chain = mock(FilterChain.class);

        MockHttpServletRequest req1 = new MockHttpServletRequest("POST", "/api/public/need-submissions");
        req1.setRemoteAddr("127.0.0.1");
        MockHttpServletResponse res1 = new MockHttpServletResponse();
        filter.doFilter(req1, res1, chain);
        assertEquals(200, res1.getStatus());

        MockHttpServletRequest req2 = new MockHttpServletRequest("POST", "/api/public/need-submissions");
        req2.setRemoteAddr("127.0.0.1");
        MockHttpServletResponse res2 = new MockHttpServletResponse();
        filter.doFilter(req2, res2, chain);
        assertEquals(429, res2.getStatus());
        assertNotNull(res2.getHeader("Retry-After"));
    }
}
