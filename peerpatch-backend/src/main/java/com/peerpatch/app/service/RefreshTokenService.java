package com.peerpatch.app.service;

import com.peerpatch.app.entity.RefreshToken;
import com.peerpatch.app.entity.User;
import com.peerpatch.app.repository.RefreshTokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;

/**
 * Manages the refresh token lifecycle, including creation, validation, rotation, and revocation.
 *
 * @author karthicknathan
 * @since 12 Dec, 2026
 */
@Service
public class RefreshTokenService {

    private final RefreshTokenRepository repository;

    @Value("${app.jwt.refresh-expiration}")
    private long refreshExpirationMs;

    public RefreshTokenService(RefreshTokenRepository repository) {
        this.repository = repository;
    }

    /**
     * Issues a new refresh token for the given user. Any previously active
     * refresh tokens are revoked before the new token is saved.
     *
     * @param user The user for whom the refresh token is being created.
     *
     * @return The raw refresh token to be sent to the client as an HTTP cookie.
     */
    @Transactional
    public String createRefreshToken(User user) {
        // Generate a new random token for each login instead of using a predictable value.
        String rawToken = UUID.randomUUID() + UUID.randomUUID().toString();
        // Revoke previous tokens so only the latest login session remains active for this user.
        repository.revokeAllByUser(user);

        RefreshToken token = new RefreshToken();
        token.setUser(user);
        // Keep only the hash in the database. The original token is returned once and sent through the cookie.
        token.setTokenHash(hash(rawToken));
        token.setExpiresAt(Instant.now().plusMillis(refreshExpirationMs));
        repository.save(token);

        return rawToken;
    }

    /**
     * Looks up the refresh token using its hash and checks whether it can
     * still be used for authentication.
     *
     * @param rawToken The refresh token received from the client's cookie.
     *
     * @return An Optional containing the token if it exists, is not revoked,
     * and has not expired. Otherwise, an empty Optional.
     */
    public Optional<RefreshToken> validateToken(String rawToken) {
        // Hash the cookie value before looking it up, since the database never stores the raw token.
        return repository.findByTokenHash(hash(rawToken))
                .filter(refreshToken -> !refreshToken.isRevoked() && !refreshToken.isExpired());
    }

    /**
     * Revokes the currently used refresh token and issues a replacement
     * for the same user.
     *
     * @param old  The refresh token that is being replaced.
     * @param user The user associated with the refresh token.
     *
     * @return The newly generated raw refresh token.
     */
    @Transactional
    public String rotateToken(RefreshToken old, User user) {
        // Revokes the token used for this request before issuing its replacement.
        old.setRevoked(true);
        repository.save(old);

        return createRefreshToken(user);
    }

    /**
     * Revokes the refresh token received from the client so it
     * cannot be used to obtain another access token.
     *
     * @param rawToken The refresh token received from the client's cookie.
     */
    @Transactional
    public void revokeToken(String rawToken) {
        repository.findByTokenHash(hash(rawToken)).ifPresent(t -> {
            // Mark the matching token as revoked so it cannot be used for another refresh request.
            t.setRevoked(true);
            repository.save(t);
        });
    }

    /**
     * Generates SHA-256 hash of the raw refresh token. This allows the
     * application to look up tokens without storing their original values
     * in the database.
     *
     * @param raw The original refresh token value.
     *
     * @return The Base64-encoded SHA-256 hash.
     */
    private String hash(String raw) {
        try {
            byte[] bytes = MessageDigest.getInstance("SHA-256")
                    .digest(raw.getBytes(StandardCharsets.UTF_8));

            return Base64.getEncoder().encodeToString(bytes);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 unavailable", e);
        }
    }
}