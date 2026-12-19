package com.relieflink.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.relieflink.backend.dto.auth.AuthResponse;
import com.relieflink.backend.dto.auth.LoginRequest;
import com.relieflink.backend.dto.auth.RegisterRequest;
import com.relieflink.backend.dto.user.UserResponse;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.service.workflow.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping(value = "/register/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AuthResponse> registerWithDetails(
            @RequestParam String fullName,
            @RequestParam String email,
            @RequestParam String phoneNumber,
            @RequestParam String password,
            @RequestParam Role role,
            @RequestParam(required = false) String organizationName,
            @RequestParam(required = false) String designation,
            @RequestParam(required = false) String registrationNumber,
            @RequestParam(required = false) String serviceArea,
            @RequestParam(required = false) Integer age,
            @RequestParam(required = false) String address,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String skills,
            @RequestParam(required = false) String availability,
            @RequestParam(required = false) String experience,
            @RequestParam(required = false) String emergencyContact,
            @RequestParam(required = false) String idProofType,
            @RequestParam(required = false) String idProofNumber,
            @RequestParam(value = "document", required = false) MultipartFile document) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registerWithDetails(
                fullName, email, phoneNumber, password, role,
                organizationName, designation, registrationNumber, serviceArea,
                age, address, city, state, skills, availability, experience, emergencyContact,
                idProofType, idProofNumber,
                document));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me() {
        return ResponseEntity.ok(authService.getCurrentUser());
    }
}
