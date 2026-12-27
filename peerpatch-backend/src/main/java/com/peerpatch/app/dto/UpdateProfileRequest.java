package com.peerpatch.app.dto;

import com.peerpatch.app.enums.Role;
import com.peerpatch.app.enums.SkillLevel;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * DTO containing the basic details for updating a user's profile.
 *
 * @author karthicknathan
 * @since 15 Dec, 2026
 */
public record UpdateProfileRequest(
        @Size(max = 100) String name,
        @Size(max = 1000) String bio,
        Role role,
        @Min(0) @Max(50) Integer yearsExperience,
        Boolean availableForReview,
        @Valid @Size(max = 30) List<SkillInput> skills) {

    /**
     * Represents a skill included in the profile update.
     *
     * @param techStackId ID of the selected tech stack.
     * @param level       Proficiency level of the skill.
     * @param strongIn    Indicates whether the user considers this a strong skill.
     */
    public record SkillInput(@NotNull Long techStackId, SkillLevel level, boolean strongIn) {
    }
}