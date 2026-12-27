package com.peerpatch.app.entity;

import com.peerpatch.app.config.TokenCryptoConverter;
import com.peerpatch.app.enums.Role;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Entity class representing a PeerPatch user account.
 *
 * @author karthicknathan
 * @since 10 Dec, 2026
 */
@Entity
@Table(name = "users")
@AllArgsConstructor
@NoArgsConstructor
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Stable GitHub numeric id, username can change, this can't.
    @Column(nullable = false, unique = true)
    private String githubId;

    @Column(nullable = false)
    private String username;

    private String name;
    private String email; // may be null if the GitHub email is private.
    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.DEVELOPER;

    private Integer yearsExperience;

    @Column(length = 1000)
    private String bio;

    // Controls appearing in reviewer matching.
    @Column(nullable = false)
    private boolean availableForReview = false;

    // Encrypted at rest (AES-GCM). Never exposed in DTOs.
    //@Convert(converter = TokenCryptoConverter.class)
    @Column(length = 1000)
    private String githubAccessToken;

    @Column(nullable = false)
    private int reputationTotal = 0;

    // Owning side is UserSkill; orphanRemoval deletes skills removed toDto this list.
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<UserSkill> skills = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private Instant createdAt;
    private Instant updatedAt;

    @PrePersist void onCreate() { createdAt = updatedAt = Instant.now(); }
    @PreUpdate  void onUpdate() { updatedAt = Instant.now(); }
}