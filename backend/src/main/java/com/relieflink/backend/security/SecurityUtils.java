package com.relieflink.backend.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;
import com.relieflink.backend.exception.ForbiddenException;
import com.relieflink.backend.exception.ResourceNotFoundException;
import com.relieflink.backend.repository.UserRepository;

@Component
public class SecurityUtils {

    private final UserRepository userRepository;

    public SecurityUtils(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public CustomUserDetails getCurrentUserDetails() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof CustomUserDetails details)) {
            throw new ForbiddenException("Authenticated user context is required");
        }
        return details;
    }

    public Long getCurrentUserId() {
        return getCurrentUserDetails().getUserId();
    }

    public Role getCurrentRole() {
        return getCurrentUserDetails().getRole();
    }

    public boolean hasRole(Role role) {
        return getCurrentRole() == role;
    }

    public boolean hasAnyRole(Role... roles) {
        Role current = getCurrentRole();
        for (Role r : roles) {
            if (current == r) {
                return true;
            }
        }
        return false;
    }

    public User getCurrentUser() {
        Long id = getCurrentUserId();
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found with ID: " + id));
    }
}
