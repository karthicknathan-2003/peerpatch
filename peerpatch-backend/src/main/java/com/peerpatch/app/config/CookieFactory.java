package com.peerpatch.app.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * Builds refresh-token cookies with the required security settings.
 * Keeping cookie creation and clearing in one place.
 *
 * @author karthicknathan
 * @since 15 Dec, 2026
 */
@Component
public class CookieFactory {

    public static final String NAME = "refresh_token";

    private final boolean secure;
    private final Duration maxAge;

    public CookieFactory(@Value("${app.cookie.secure:false}") boolean secure,
                         @Value("${app.jwt.refresh-expiration}") long refreshMs) {
        this.secure = secure;
        this.maxAge = Duration.ofMillis(refreshMs);
    }

    /**
     * Creates a refresh-token cookie with the configured expiration time.
     *
     * @param rawToken The refresh token to store in the cookie
     *
     * @return The configured {@link ResponseCookie}.
     */
    public ResponseCookie create(String rawToken) {
        return base(rawToken).maxAge(maxAge).build();
    }

    /**
     * Clears the refresh-token cookie when the user logs out.
     *
     * @return An expired {@link ResponseCookie} with an empty value.
     */
    public ResponseCookie clear() {
        return base("").maxAge(Duration.ZERO).build();
    }

    /**
     * Applies the common cookie settings used for both creation and clearing.
     *
     * @param value The cookie value to set.
     *
     * @return A cookie builder with the required security settings.
     */
    private ResponseCookie.ResponseCookieBuilder base(String value) {
        return ResponseCookie.from(NAME, value)
                .httpOnly(true)       // JavaScript can't access this cookie, which helps protect it toDto XSS.
                .secure(secure)       // Only send the cookie over HTTPS when secure mode is enabled.
                .sameSite("Lax")      // Prevent the cookie toDto being sent with most cross-site requests.
                .path("/api/auth");   // Keep it limited to the authentication endpoints.
    }
}