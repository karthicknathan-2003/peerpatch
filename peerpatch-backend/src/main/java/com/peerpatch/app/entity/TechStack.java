package com.peerpatch.app.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Entity class representing a technology users can list as a skill (e.g. React, Spring Boot).
 *
 * @author karthicknathan
 * @since 10 Dec, 2026
 */
@Entity
@Table(name = "tech_stacks")
@AllArgsConstructor
@NoArgsConstructor
@Data
public class TechStack {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    // FRONTEND, BACKEND, LANGUAGE, DATABASE, DEVOPS
    private String category;
}