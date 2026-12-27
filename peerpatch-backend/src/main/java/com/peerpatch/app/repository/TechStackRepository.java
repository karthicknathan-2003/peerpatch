package com.peerpatch.app.repository;

import com.peerpatch.app.entity.TechStack;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repository interface for querying available {@link TechStack} records.
 *
 * @author karthicknathan
 * @since 12 Dec, 2026
 */
public interface TechStackRepository extends JpaRepository<TechStack, Long> {
    /**
     * Returns all tech stacks sorted alphabetically by name.
     *
     * @return Ordered list of tech stacks.
     */
    List<TechStack> findAllByOrderByNameAsc();
}