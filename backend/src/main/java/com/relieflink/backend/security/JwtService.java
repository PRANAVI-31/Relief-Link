package com.relieflink.backend.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

/**
 * Dependency-free RFC 7519 HS256 JWT service using JDK HmacSHA256.
 */
@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);
    private static final String HMAC_ALG = "HmacSHA256";
    private static final Base64.Encoder B64_ENC = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder B64_DEC = Base64.getUrlDecoder();
    private static final String HEADER_B64 = B64_ENC.encodeToString(
            "{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));

    private final byte[] secretKey;
    private final long expirationMs;
    private final ObjectMapper objectMapper;

    public JwtService(
            @Value("${relieflink.jwt.secret:}") String configuredSecret,
            @Value("${relieflink.jwt.expiration-ms:86400000}") long expirationMs,
            ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.expirationMs = expirationMs;
        if (configuredSecret == null || configuredSecret.isBlank()) {
            byte[] generated = new byte[32];
            new SecureRandom().nextBytes(generated);
            this.secretKey = generated;
            log.warn("JWT secret (JWT_SECRET) is not configured; generated an ephemeral runtime key. "
                    + "Tokens will be invalidated on restart. Set JWT_SECRET in production.");
        } else {
            byte[] keyBytes = configuredSecret.getBytes(StandardCharsets.UTF_8);
            if (keyBytes.length < 32) {
                throw new IllegalStateException("JWT_SECRET must be at least 32 bytes long for HS256.");
            }
            this.secretKey = keyBytes;
        }
    }

    public String generateToken(CustomUserDetails user) {
        long nowSec = Instant.now().getEpochSecond();
        long expSec = nowSec + (expirationMs / 1000L);

        Map<String, Object> claims = new LinkedHashMap<>();
        claims.put("sub", user.getEmail());
        claims.put("uid", user.getUserId());
        claims.put("role", user.getRole().name());
        claims.put("iat", nowSec);
        claims.put("exp", expSec);

        try {
            String payloadB64 = B64_ENC.encodeToString(
                    objectMapper.writeValueAsBytes(claims));
            String signingInput = HEADER_B64 + "." + payloadB64;
            String signatureB64 = sign(signingInput);
            return signingInput + "." + signatureB64;
        } catch (Exception e) {
            throw new IllegalStateException("Failed to generate JWT token", e);
        }
    }

    public long getExpirationMs() {
        return expirationMs;
    }

    public JwtClaims parseAndValidate(String token) {
        if (token == null || token.isBlank()) {
            return null;
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            return null;
        }
        try {
            String headerJson = new String(B64_DEC.decode(parts[0]), StandardCharsets.UTF_8);
            Map<String, Object> header = objectMapper.readValue(
                    headerJson, new TypeReference<Map<String, Object>>() {});
            if (!"HS256".equals(header.get("alg"))) {
                return null;
            }

            String signingInput = parts[0] + "." + parts[1];
            String expectedSig = sign(signingInput);
            if (!MessageDigest.isEqual(
                    expectedSig.getBytes(StandardCharsets.UTF_8),
                    parts[2].getBytes(StandardCharsets.UTF_8))) {
                return null;
            }

            String payloadJson = new String(B64_DEC.decode(parts[1]), StandardCharsets.UTF_8);
            Map<String, Object> claims = objectMapper.readValue(
                    payloadJson, new TypeReference<Map<String, Object>>() {});

            Object expObj = claims.get("exp");
            if (!(expObj instanceof Number expNum)) {
                return null;
            }
            long nowSec = Instant.now().getEpochSecond();
            if (nowSec >= expNum.longValue()) {
                return null;
            }

            String email = (String) claims.get("sub");
            Object uidObj = claims.get("uid");
            String role = (String) claims.get("role");
            if (email == null || !(uidObj instanceof Number uidNum) || role == null) {
                return null;
            }
            return new JwtClaims(email, uidNum.longValue(), role, expNum.longValue());
        } catch (Exception e) {
            return null;
        }
    }

    private String sign(String data) throws Exception {
        Mac mac = Mac.getInstance(HMAC_ALG);
        mac.init(new SecretKeySpec(secretKey, HMAC_ALG));
        byte[] sig = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return B64_ENC.encodeToString(sig);
    }

    public record JwtClaims(String email, Long userId, String role, long expEpochSec) {}
}
