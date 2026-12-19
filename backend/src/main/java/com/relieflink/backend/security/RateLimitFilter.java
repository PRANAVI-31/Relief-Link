package com.relieflink.backend.security;

import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.relieflink.backend.dto.common.ApiErrorResponse;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.ObjectMapper;

/**
 * Lightweight fixed-window in-memory rate limiter for public and authentication endpoints.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_SECONDS = 60L;
    private static final int CLEANUP_THRESHOLD = 10_000;

    private final boolean enabled;
    private final int submissionsPerMinute;
    private final int loginPerMinute;
    private final int registerPerMinute;
    private final boolean trustForwardedHeaders;
    private final ObjectMapper objectMapper;
    private final Map<String, WindowCounter> counters = new ConcurrentHashMap<>();

    public RateLimitFilter(
            @Value("${relieflink.ratelimit.enabled:true}") boolean enabled,
            @Value("${relieflink.ratelimit.public-submission-per-minute:10}") int submissionsPerMinute,
            @Value("${relieflink.ratelimit.auth-login-per-minute:20}") int loginPerMinute,
            @Value("${relieflink.ratelimit.auth-register-per-minute:10}") int registerPerMinute,
            @Value("${relieflink.trust-forwarded-headers:false}") boolean trustForwardedHeaders,
            ObjectMapper objectMapper) {
        this.enabled = enabled;
        this.submissionsPerMinute = submissionsPerMinute;
        this.loginPerMinute = loginPerMinute;
        this.registerPerMinute = registerPerMinute;
        this.trustForwardedHeaders = trustForwardedHeaders;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        if (!enabled || !"POST".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String path = request.getRequestURI();
        LimitRule rule = resolveRule(path);
        if (rule == null) {
            filterChain.doFilter(request, response);
            return;
        }

        long nowSec = Instant.now().getEpochSecond();
        if (counters.size() > CLEANUP_THRESHOLD) {
            counters.entrySet().removeIf(e -> nowSec - e.getValue().windowStartSec >= WINDOW_SECONDS);
        }

        String key = rule.bucket() + "|" + resolveClientIp(request);
        WindowCounter counter = counters.compute(key, (k, existing) -> {
            if (existing == null || nowSec - existing.windowStartSec >= WINDOW_SECONDS) {
                return new WindowCounter(nowSec);
            }
            return existing;
        });

        int count = counter.count.incrementAndGet();
        if (count > rule.limit()) {
            long retryAfter = Math.max(1L, WINDOW_SECONDS - (nowSec - counter.windowStartSec));
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", String.valueOf(retryAfter));
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            ApiErrorResponse body = ApiErrorResponse.of(
                    429,
                    "Too Many Requests",
                    "Rate limit exceeded. Please retry in " + retryAfter + " seconds.",
                    path);
            objectMapper.writeValue(response.getOutputStream(), body);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private LimitRule resolveRule(String path) {
        if ("/api/public/need-submissions".equals(path) || "/api/public-need-submissions".equals(path)) {
            return new LimitRule("public-sub", submissionsPerMinute);
        }
        if ("/api/auth/login".equals(path)) {
            return new LimitRule("auth-login", loginPerMinute);
        }
        if ("/api/auth/register".equals(path) || "/api/auth/register/submit".equals(path)) {
            return new LimitRule("auth-reg", registerPerMinute);
        }
        return null;
    }

    private String resolveClientIp(HttpServletRequest req) {
        if (trustForwardedHeaders) {
            String forwarded = req.getHeader("X-Forwarded-For");
            if (forwarded != null && !forwarded.isBlank()) {
                return forwarded.split(",")[0].trim();
            }
        }
        String remote = req.getRemoteAddr();
        return remote != null ? remote : "unknown";
    }

    private record LimitRule(String bucket, int limit) {}

    private static final class WindowCounter {
        final long windowStartSec;
        final AtomicInteger count = new AtomicInteger(0);

        WindowCounter(long windowStartSec) {
            this.windowStartSec = windowStartSec;
        }
    }
}
