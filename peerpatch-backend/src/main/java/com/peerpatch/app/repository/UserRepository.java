package com.peerpatch.app.repository;

import com.peerpatch.app.entity.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repository interface for managing {@code User} persistence operations.
 *
 * @author karthicknathan
 * @since 12 Dec, 2026
 */
public interface UserRepository extends JpaRepository<User, Long> {
    /**
     * Finds a user by their GitHub numeric ID.
     *
     * @param githubId GitHub user ID string.
     *
     * @return The matching user if present.
     */
    Optional<User> findByGithubId(String githubId);

    /**
     * Loads a user along with their skills and tech stacks in a single query to avoid N+1 selects.
     *
     * @param id User ID.
     *
     * @return The user with skills if found.
     */
    // Used EntityGraph to load the user's skills and their tech stack details together.
    // Both relationships are lazy-loaded, so fetching them here avoids extra queries
    // when building the user's profile response.
    @EntityGraph(attributePaths = {"skills", "skills.techStack"})
    Optional<User> findWithSkillsById(Long id);
}