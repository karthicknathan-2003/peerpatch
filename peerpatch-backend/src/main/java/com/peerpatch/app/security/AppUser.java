package com.peerpatch.app.security;

import com.peerpatch.app.entity.User;
import com.peerpatch.app.enums.Role;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Principal placed in the Context by {@link JwtFilter}.
 *
 * @author karthicknathan
 * @since 12 Dec, 2026
 */
@Getter
public class AppUser implements UserDetails {

    private final Long id;
    private final String githubId;
    private final String username;
    private final Role role;

    /**
     * Creates an authenticated principal from core user fields.
     *
     * @param id       User ID.
     * @param githubId GitHub numeric ID.
     * @param username GitHub username
     * @param role     Assigned user account role.
     */
    public AppUser(Long id, String githubId, String username, Role role) {
        this.id = id;
        this.githubId = githubId;
        this.username = username;
        this.role = role;
    }

    /**
     * Builds an {@link AppUser} principal from a persisted {@link User} entity.
     *
     * @param user The user entity.
     *
     * @return The corresponding principal.
     */
    public static AppUser from(User user) {
        return new AppUser(user.getId(), user.getGithubId(), user.getUsername(), user.getRole());
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return null;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}