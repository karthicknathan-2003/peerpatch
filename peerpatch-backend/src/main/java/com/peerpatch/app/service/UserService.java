
package com.peerpatch.app.service;

import com.peerpatch.app.dto.UpdateProfileRequest;
import com.peerpatch.app.dto.UserDto;
import com.peerpatch.app.entity.TechStack;
import com.peerpatch.app.entity.User;
import com.peerpatch.app.entity.UserSkill;
import com.peerpatch.app.enums.Role;
import com.peerpatch.app.enums.SkillLevel;
import com.peerpatch.app.repository.TechStackRepository;
import com.peerpatch.app.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Handles user creation through GitHub login and manages profile updates,
 * including the user's experience, application role, and tech stack.
 *
 * @author karthicknathan
 * @since 11 Dec, 2026
 */
@Service
public class UserService {

    private final UserRepository users;
    private final TechStackRepository techStacks;

    public UserService(UserRepository users, TechStackRepository techStacks) {
        this.users = users;
        this.techStacks = techStacks;
    }

    /**
     * Creates a user record on their first GitHub login and updates
     * GitHub-managed details on subsequent logins without overwriting
     * profile information maintained by the user.
     *
     * @param githubId    GitHub's unique numeric user ID.
     * @param username    Current GitHub username.
     * @param name        GitHub display name, used when creating the profile.
     * @param email       GitHub email address, which may be null for private emails.
     * @param avatarUrl   URL of the user's GitHub profile picture.
     * @param accessToken OAuth2 access token received from GitHub.
     *
     * @return The saved user entity.
     */
    @Transactional
    public User upsertFromGithub(String githubId, String username, String name,
                                 String email, String avatarUrl, String accessToken) {
        User user = users.findByGithubId(githubId).orElseGet(User::new);
        boolean isNew = user.getId() == null;

        user.setGithubId(githubId);

        // GitHub owns these fields, so refresh them on every login to keep the profile in sync.
        user.setUsername(username);
        user.setAvatarUrl(avatarUrl);
        user.setGithubAccessToken(accessToken);

        // GitHub may not return an email for private profiles,
        // so don't replace an existing email with null.
        if (email != null) user.setEmail(email);

        // Users can edit their display name in PeerPatch,
        // so only use GitHub's name as the initial default.
        if (isNew) user.setName(name != null ? name : username);

        return users.save(user);
    }

    /**
     * Fetches a user's profile along with their associated skills
     * and converts the entity into a DTO for the response.
     *
     * @param id ID of the user.
     *
     * @return The user's profile details.
     */
    @Transactional(readOnly = true)
    public UserDto getById(Long id) {
        return UserDto.toDto(load(id));
    }

    /**
     * Updates the profile fields provided in the request while leaving
     * fields that were not included unchanged.
     *
     * @param id                   ID of the user being updated.
     * @param updateProfileRequest Profile fields submitted for the update.
     *
     * @return The updated profile as a DTO.
     *
     * @throws ResponseStatusException If the requested role is ADMIN.
     */
    @Transactional
    public UserDto updateProfile(Long id, UpdateProfileRequest updateProfileRequest) {
        User user = load(id);

        if (updateProfileRequest.name() != null) user.setName(updateProfileRequest.name().trim());
        if (updateProfileRequest.bio() != null) user.setBio(updateProfileRequest.bio().trim());
        if (updateProfileRequest.yearsExperience() != null)
            user.setYearsExperience(updateProfileRequest.yearsExperience());
        if (updateProfileRequest.availableForReview() != null)
            user.setAvailableForReview(updateProfileRequest.availableForReview());

        if (updateProfileRequest.role() != null) {
            // Profile updates must not allow users to grant themselves administrative access.
            if (updateProfileRequest.role() == Role.ADMIN) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Role not assignable");
            }
            user.setRole(updateProfileRequest.role());
        }

        if (updateProfileRequest.skills() != null) syncSkills(user, updateProfileRequest.skills());

        // The entity is managed by the current transaction,
        // so Hibernate persists these changes through dirty checking.
        return UserDto.toDto(user);
    }

    /**
     * Synchronizes the user's existing skills with the list submitted in the profile update.
     * Existing records are updated, removed skills are deleted, and newly selected tech stacks are added.
     *
     * <p>Updating existing records in place avoids unique-constraint conflicts
     * that can occur when Hibernate inserts new rows before deleting old ones.</p>
     *
     * @param user   User whose skills are being updated.
     * @param inputs Skills submitted in the profile update request.
     */
    private void syncSkills(User user, List<UpdateProfileRequest.SkillInput> inputs) {
        // Keep one entry per tech stack. If the request contains duplicates,
        // the last submitted value takes precedence.
        Map<Long, UpdateProfileRequest.SkillInput> wanted = new LinkedHashMap<>();
        inputs.forEach(skillInput -> wanted.put(skillInput.techStackId(), skillInput));

        // Fetch all selected tech stacks in one query instead of querying separately for each skill.
        // Reject the request if any submitted tech stack ID does not exist.
        Map<Long, TechStack> stacks = techStacks.findAllById(wanted.keySet()).stream()
                .collect(Collectors.toMap(TechStack::getId, Function.identity()));

        if (stacks.size() != wanted.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown tech stack");
        }

        // Remove skills that are no longer part of the submitted list.
        // orphanRemoval handles deleting their corresponding database records.
        user.getSkills().removeIf(userSkill -> !wanted.containsKey(userSkill.getTechStack().getId()));

        // Keep references to the remaining skill records so they can be updated instead of recreated.
        Map<Long, UserSkill> existing = user.getSkills().stream()
                .collect(Collectors.toMap(userSkill -> userSkill.getTechStack().getId(), Function.identity()));

        wanted.forEach((stackId, in) -> {
            UserSkill skill = existing.get(stackId);

            if (skill == null) {
                // Create an association only when the user has selected a tech stack they haven't added before.
                skill = new UserSkill(user, stacks.get(stackId));
                user.getSkills().add(skill);
            }

            // Apply the submitted skill details. Use INTERMEDIATE when no level is provided.
            skill.setLevel(in.level() != null ? in.level() : SkillLevel.INTERMEDIATE);
            skill.setStrongIn(in.strongIn());
        });
    }

    /**
     * Loads a user together with their skills so profile operations
     * can access the required relationships within the transaction.
     *
     * @param id ID of the user.
     *
     * @return The matching user entity.
     *
     * @throws ResponseStatusException If no user exists with the given user ID.
     */
    private User load(Long id) {
        return users.findWithSkillsById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}