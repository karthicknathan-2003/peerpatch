package com.peerpatch.app.entity;

import com.peerpatch.app.enums.SkillLevel;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Join entity between a User and a TechStack, with level and "strong in" flag.
 *
 * @author karthicknathan
 * @since 10 Dec, 2026
 */
@Entity
@Table(name = "user_skills",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "tech_stack_id"}))
@AllArgsConstructor
@NoArgsConstructor
@Data
public class UserSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tech_stack_id")
    private TechStack techStack;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SkillLevel level = SkillLevel.INTERMEDIATE;

    // Weighted higher in reviewer matching.
    private boolean strongIn;

    /**
     * Creates a skill link with the default {@link SkillLevel#INTERMEDIATE} level.
     *
     * @param user      The user who has the skill.
     * @param techStack The referenced tech stack.
     */
    public UserSkill(User user, TechStack techStack) {
        this.user = user;
        this.techStack = techStack;
    }
}