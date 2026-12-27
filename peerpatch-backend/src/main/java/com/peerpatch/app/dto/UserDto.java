package com.peerpatch.app.dto;

import com.peerpatch.app.entity.User;
import com.peerpatch.app.entity.UserSkill;
import com.peerpatch.app.enums.Role;
import com.peerpatch.app.enums.SkillLevel;

import java.util.List;

/**
 * DTO containing the basic details of a user.
 *
 * @author karthicknathan
 * @since 15 Dec, 2026
 */
public record UserDto(
        Long id, String username, String name, String avatarUrl, String bio,
        Role role, Integer yearsExperience, boolean availableForReview,
        int reputationTotal, List<SkillDto> skills) {

    /**
     * Skill row shown on the profile.
     *
     * @param techStackId   ID of the tech stack.
     * @param techStackName Display name of the tech stack.
     * @param level         Proficiency level of the tech stack.
     * @param strongIn      Whether the user is strong in this stack.
     */
    public record SkillDto(Long techStackId, String techStackName, SkillLevel level, boolean strongIn) {
        static SkillDto toSkillDto(UserSkill userSkill) {
            return new SkillDto(userSkill.getTechStack().getId(), userSkill.getTechStack().getName(),
                    userSkill.getLevel(), userSkill.isStrongIn());
        }
    }

    /**
     * Converts a {@link User} entity to a {@link UserDto}.
     *
     * @param user The user entity to be converted as DTO.
     *
     * @return The user profile DTO.
     */
    public static UserDto toDto(User user) {
        return new UserDto(user.getId(), user.getUsername(), user.getName(), user.getAvatarUrl(),
                user.getBio(), user.getRole(), user.getYearsExperience(), user.isAvailableForReview(),
                user.getReputationTotal(), user.getSkills().stream().map(SkillDto::toSkillDto).toList());
    }
}