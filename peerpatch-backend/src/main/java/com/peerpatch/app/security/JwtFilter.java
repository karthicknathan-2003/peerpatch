package com.peerpatch.app.security;

import com.peerpatch.app.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JWT authentication filter that validates JWT tokens on each request. Extracts and
 * validates the JWT token from the Authorization header, then sets the authentication
 * context if the token is valid.
 *
 * @author karthicknathan
 * @since 10 Dec, 2026
 */
@Component
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    public JwtFilter(JwtUtil jwtUtil, UserRepository userRepository) {
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
    }

    /**
     * Checks the {@code Authorization} header for a valid bearer token and authenticates the request.
     * Missing or invalid tokens simply pass through so public endpoints work and protected
     * ones hit the 401 entry point.
     *
     * @param req   Incoming HTTP request.
     * @param res   Outgoing HTTP response.
     * @param chain Remaining filter chain.
     *
     * @throws ServletException If filter processing fails.
     * @throws IOException      If an I/O error occurs.
     */
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res,
                                    FilterChain chain) throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        // Let the chain continue unauthenticated, if there are no Bearer token.
        if (header == null || !header.startsWith("Bearer ")) {
            chain.doFilter(req, res);
            return;
        }

        // Remove the "Bearer ".
        String token = header.substring(7);
        // Invalid or expired token don't populate in Context.
        if (!jwtUtil.isValid(token)) {
            chain.doFilter(req, res);
            return;
        }

        // Load fresh user state so role changes take effect without waiting for token expiry.
        Long userId = jwtUtil.extractUserId(token);
        userRepository.findById(userId).ifPresent(user -> {
            AppUser appUser = AppUser.from(user);
            UsernamePasswordAuthenticationToken authenticationToken =
                    new UsernamePasswordAuthenticationToken(appUser, null, appUser.getAuthorities());
            SecurityContextHolder.getContext().setAuthentication(authenticationToken);
        });

        chain.doFilter(req, res);
    }
}