package com.peerpatch.app.dto;

import com.peerpatch.app.entity.TechStack;

/**
 * DTO containing the basic details of a tech stack.
 *
 * @author karthicknathan
 * @since 15 Dec, 2026
 */
public record TechStackDto(Long id, String name, String category) {
    /**
     * Converts a TechStack entity into its DTO.
     *
     * @param techStack Tech stack entity to convert.
     *
     * @return Tech stack DTO.
     */
    public static TechStackDto toDto(TechStack techStack) {
        return new TechStackDto(techStack.getId(), techStack.getName(), techStack.getCategory());
    }
}