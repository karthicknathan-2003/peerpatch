package com.peerpatch.app.controller;

import com.peerpatch.app.dto.TechStackDto;
import com.peerpatch.app.dto.UpdateProfileRequest;
import com.peerpatch.app.dto.UserDto;
import com.peerpatch.app.repository.TechStackRepository;
import com.peerpatch.app.security.AppUser;
import com.peerpatch.app.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Rest Controller for handling user profile operations and provides available tech stack options.
 *
 * @author karthicknathan
 * @since 12 Dec, 2026
 */
@RestController
@RequestMapping("/api")
public class UserController {

    private final UserService userService;
    private final TechStackRepository techStacks;

    public UserController(UserService userService, TechStackRepository techStacks) {
        this.userService = userService;
        this.techStacks = techStacks;
    }

    /**
     * Fetches the profile of the currently logged-in user.
     *
     * @param principal Authenticated user toDto the context.
     *
     * @return The user's profile.
     */
    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal AppUser principal) {
        return userService.getById(principal.getId());
    }

    /**
     * Updates the profile of the currently logged-in user.
     *
     * @param principal Authenticated user toDto the context.
     * @param req       Profile details to be updated.
     *
     * @return The updated user profile.
     */
    @PutMapping("/me")
    public UserDto updateUser(@AuthenticationPrincipal AppUser principal,
                              @Valid @RequestBody UpdateProfileRequest req) {
        return userService.updateProfile(principal.getId(), req);
    }

    /**
     * Retrieves a user's public profile using their ID.
     *
     * @param id ID of the user to retrieve.
     *
     * @return The requested user's profile.
     */
    @GetMapping("/users/{id}")
    public UserDto byId(@PathVariable Long id) {
        return userService.getById(id);
    }

    /**
     * Returns all available tech stacks in alphabetical order.
     *
     * @return List of tech stack options.
     */
    @GetMapping("/tech-stacks")
    public List<TechStackDto> techStacks() {
        return techStacks.findAllByOrderByNameAsc().stream().map(TechStackDto::toDto).toList();
    }
}