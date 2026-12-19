package com.relieflink.backend.service.workflow;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.relieflink.backend.dto.common.PageResponse;
import com.relieflink.backend.dto.user.UpdateUserStatusRequest;
import com.relieflink.backend.dto.user.UserResponse;
import com.relieflink.backend.entity.AccountStatus;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.ConflictException;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.repository.UserRepository;
import com.relieflink.backend.security.SecurityUtils;

import jakarta.persistence.criteria.Predicate;

@Service
public class UserWorkflowService {

    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;
    private final AuditTrailService auditTrailService;

    public UserWorkflowService(
            UserRepository userRepository,
            SecurityUtils securityUtils,
            AuditTrailService auditTrailService) {
        this.userRepository = userRepository;
        this.securityUtils = securityUtils;
        this.auditTrailService = auditTrailService;
    }

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> listUsers(Role role, AccountStatus status, String q, Pageable pageable) {
        Specification<User> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (role != null) {
                predicates.add(cb.equal(root.get("role"), role));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("accountStatus"), status));
            }
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("fullName")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern)));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<User> page = userRepository.findAll(spec, pageable);
        return PageResponse.from(page, UserResponse::from);
    }

    @Transactional(readOnly = true)
    public UserResponse getById(Long userId) {
        Long currentId = securityUtils.getCurrentUserId();
        if (!currentId.equals(userId) && !securityUtils.hasRole(Role.ADMIN)) {
            throw new ForbiddenException("You can only view your own user account");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse updateStatus(Long userId, UpdateUserStatusRequest request) {
        User admin = securityUtils.getCurrentUser();
        if (admin.getUserId().equals(userId) && request.accountStatus() != AccountStatus.ACTIVE) {
            throw new ConflictException("Administrators cannot deactivate or block their own account");
        }
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        AccountStatus previous = target.getAccountStatus();
        target.setAccountStatus(request.accountStatus());
        User saved = userRepository.save(target);

        auditTrailService.record(admin, "USER", saved.getUserId(), "USER_STATUS_CHANGED",
                "Account status changed from " + previous + " to " + saved.getAccountStatus());
        return UserResponse.from(saved);
    }
}
