package com.peerpatch.app.controller;

import com.peerpatch.app.config.CookieFactory;
import com.peerpatch.app.repository.UserRepository;
import com.peerpatch.app.security.AppUser;
import com.peerpatch.app.security.JwtUtil;
import com.peerpatch.app.service.RefreshTokenService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.Map;
import java.util.Optional;

/**
 * Rest Controller for user login, token refresh and logout using JWT and HTTP-only cookies.
 *
 * @author karthicknathan
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JwtUtil jwtService;
    private final RefreshTokenService refreshTokenService;
    private final CookieFactory cookieFactory;

    public AuthController(JwtUtil jwtService, RefreshTokenService refreshTokenService, CookieFactory cookieFactory) {
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
        this.cookieFactory = cookieFactory;
    }

    /**
     * Checks the refresh token cookie and issues a new access token if the session is still valid.
     * The refresh token is also rotated so the previous one can't be reused.
     *
     * @param req The incoming request containing the refresh-token cookie.
     * @param res The response used to send the updated refresh-token cookie.
     *
     * @return A new access token if authenticated, or an unauthenticated status otherwise.
     */
    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(HttpServletRequest req, HttpServletResponse res) {
        // Extract the refresh_token cookie.
        String rawToken = Arrays.stream(
                        Optional.ofNullable(req.getCookies()).orElse(new Cookie[0]))
                .filter(c -> "refresh_token".equals(c.getName()))
                .map(Cookie::getValue)
                .findFirst().orElse(null);

        if (rawToken == null) {
            return ResponseEntity.ok(Map.of("authenticated", false));
        }

        return refreshTokenService.validateToken(rawToken)
                .map(rt -> {
                    // Create a new access token using the user, associated with the refresh token.
                    AppUser user = AppUser.from(rt.getUser());
                    String newAccess = jwtService.generateToken(user);

                    // Replace the old refresh token so it can't be used again.
                    String newRaw = refreshTokenService.rotateToken(rt, rt.getUser());
                    Cookie newCookie = new Cookie("refresh_token", newRaw);
                    newCookie.setHttpOnly(true);
                    newCookie.setPath("/api/auth");
                    newCookie.setMaxAge(7 * 24 * 3600);
                    res.addCookie(newCookie);

                    return ResponseEntity.ok(Map.of("accessToken", newAccess));
                })
                .orElseGet(() -> {
                    // Clear stale/revoked cookie so subsequent refreshes stay clean
                    Cookie clear = new Cookie("refresh_token", "");
                    clear.setHttpOnly(true);
                    clear.setPath("/api/auth");
                    clear.setMaxAge(0);
                    res.addCookie(clear);
                    return ResponseEntity.ok(Map.of("authenticated", String.valueOf(false)));
                });
    }

    /**
     * Revokes the current refresh token and clears the cookie toDto the browser.
     *
     * @param req The incoming request containing the refresh token cookie.
     * @param res The response used to clear the refresh token cookie.
     *
     * @return A confirmation message after logout.
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest req, HttpServletResponse res) {
        // Revoke the refresh token in the database before clearing the browser cookie.
        Arrays.stream(Optional.ofNullable(req.getCookies()).orElse(new Cookie[0]))
                .filter(c -> "refresh_token".equals(c.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .ifPresent(refreshTokenService::revokeToken);

        // Clear the cookie immediately
        Cookie clear = new Cookie("refresh_token", "");
        clear.setHttpOnly(true);
        clear.setPath("/api/auth");
        clear.setMaxAge(0); // expire immediately
        res.addCookie(clear);

        SecurityContextHolder.clearContext();
        return ResponseEntity.ok(Map.of("message", "Logged out"));
    }
}