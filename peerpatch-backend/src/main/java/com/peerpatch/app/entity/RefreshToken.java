package com.peerpatch.app.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Entity class representing a persisted refresh token in the database. Used to
 * validate and rotate refresh tokens across sessions.
 *
 * @author karthicknathan
 * @since 10 Dec, 2026
 */
@Entity
@Table(name = "refresh_tokens")
@Data
@NoArgsConstructor
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Which user owns this token.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // Store SHA-256 hash - raw token only lives in the cookie
    @Column(nullable = false, unique = true)
    private String tokenHash;

    @Column(nullable = false)
    private Instant expiresAt;

    // Revoked on logout or rotation.
    private boolean revoked = false;

    /**
     * Checks whether this token has been expired.
     *
     * @return {@code true} if the token is expired.
     */
    public boolean isExpired() {
        return Instant.now().isAfter(expiresAt);
    }
}