package com.peerpatch.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the PeerPatch backend application.
 *
 * @author karthicknathan
 * @since 10 Dec, 2026
 */
@SpringBootApplication
public class PeerPatchApplication {
    /**
     * Boots the Spring application context.
     *
     * @param args Command-line arguments passed at startup.
     */
    public static void main(String[] args) {
        SpringApplication.run(PeerPatchApplication.class, args);
    }
}