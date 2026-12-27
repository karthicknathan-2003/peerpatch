package com.peerpatch.app.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

/**
 * Utility or service class for handling JWT operations. Provides methods for token generation,
 * validation, and username extraction. Uses HS512 signature algorithm for token signing.
 *
 * @author karthicknathan
 * @since Dec 11, 2026
 */
@Service
public class JwtUtil {
    @Value("${app.jwt.secret}")
    private String secret;

    @Value("${app.jwt.expiration}")
    private long expirationMs; // 15 min

    /**
     * Builds the HMAC-SHA256 signing key from the base64 secret.
     */
    private SecretKey signingKey() {
        return Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
    }

    /**
     * Generates a signed access JWT for the given user.
     *
     * @param user The authenticated user principal.
     *
     * @return Generated JWT string.
     */
    public String generateToken(AppUser user) {
        return Jwts.builder()
                .subject(String.valueOf(user.getId()))   // userId as subject
                .claim("username", user.getUsername())   // used for display
                .claim("role", user.getRole().name())    // authorization checks
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationMs))
                .signWith(signingKey())
                .compact();
    }

    /**
     * Parses and verifies a JWT signature and expiration.
     *
     * @param token Generated JWT string.
     *
     * @return Verified token claims.
     *
     * @throws JwtException If the token is expired or malformed.
     */
    public Claims extractClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * Checks whether a token has a valid signature and has not expired.
     *
     * @param token Generated JWT string.
     *
     * @return {@code true} if valid, otherwise {@code false}.
     */
    public boolean isValid(String token) {
        try {
            extractClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false; // expired, tampered, malformed
        }
    }

    /**
     * Extracts the user ID from the token's claim.
     *
     * @param token Generated JWT string.
     *
     * @return User ID from the claim.
     */
    public Long extractUserId(String token) {
        return Long.parseLong(extractClaims(token).getSubject());
    }
}