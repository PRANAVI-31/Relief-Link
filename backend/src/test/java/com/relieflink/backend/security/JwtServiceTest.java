package com.relieflink.backend.security;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

import com.relieflink.backend.entity.AccountStatus;
import com.relieflink.backend.entity.Role;
import com.relieflink.backend.entity.User;

import tools.jackson.databind.ObjectMapper;

class JwtServiceTest {

    private static final String SECRET = "0123456789abcdef0123456789abcdef";

    @Test
    void generateAndValidateTokenSucceeds() {
        JwtService jwtService = new JwtService(SECRET, 60_000L, new ObjectMapper());
        User user = new User();
        user.setUserId(42L);
        user.setFullName("Test Coord");
        user.setEmail("coord@example.org");
        user.setPasswordHash("hashed");
        user.setRole(Role.COORDINATOR);
        user.setAccountStatus(AccountStatus.ACTIVE);

        String token = jwtService.generateToken(new CustomUserDetails(user));
        assertNotNull(token);

        JwtService.JwtClaims claims = jwtService.parseAndValidate(token);
        assertNotNull(claims);
        assertEquals("coord@example.org", claims.email());
        assertEquals(42L, claims.userId());
        assertEquals("COORDINATOR", claims.role());
    }

    @Test
    void tamperedTokenIsRejected() {
        JwtService jwtService = new JwtService(SECRET, 60_000L, new ObjectMapper());
        User user = new User();
        user.setUserId(7L);
        user.setEmail("partner@example.org");
        user.setPasswordHash("hashed");
        user.setRole(Role.PARTNER);
        user.setAccountStatus(AccountStatus.ACTIVE);

        String token = jwtService.generateToken(new CustomUserDetails(user));
        String tampered = token.substring(0, token.length() - 2) + "xx";
        assertNull(jwtService.parseAndValidate(tampered));
    }

    @Test
    void expiredTokenIsRejected() {
        JwtService jwtService = new JwtService(SECRET, -5_000L, new ObjectMapper());
        User user = new User();
        user.setUserId(9L);
        user.setEmail("vol@example.org");
        user.setPasswordHash("hashed");
        user.setRole(Role.VOLUNTEER);
        user.setAccountStatus(AccountStatus.ACTIVE);

        String token = jwtService.generateToken(new CustomUserDetails(user));
        assertNull(jwtService.parseAndValidate(token));
    }

    @Test
    void shortSecretThrowsException() {
        assertThrows(IllegalStateException.class,
                () -> new JwtService("too-short", 60_000L, new ObjectMapper()));
    }
}
