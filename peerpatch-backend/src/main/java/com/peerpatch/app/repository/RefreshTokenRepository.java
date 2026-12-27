package com.peerpatch.app.repository;

import com.peerpatch.app.entity.RefreshToken;
import com.peerpatch.app.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

/**
 * Repository interface for hashed {@link RefreshToken} records.
 *
 * @author karthicknathan
 * @since 12 Dec, 2026
 */
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    /**
     * Fetches a refresh token by its SHA-256 hash.
     *
     * @param tokenHash Base64-encoded SHA-256 hash of the raw token.
     *
     * @return The matching token if found.
     */
    Optional<RefreshToken> findByTokenHash(String tokenHash);

    /**
     * Revokes all active tokens for a user to use a single active session per user.
     *
     * @param user The owner of the token.
     */
    @Modifying
    @Query("UPDATE RefreshToken r SET r.revoked = true WHERE r.user = :user AND r.revoked = false")
    void revokeAllByUser(@Param("user") User user);
}