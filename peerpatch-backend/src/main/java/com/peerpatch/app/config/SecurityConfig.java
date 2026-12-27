package com.peerpatch.app.config;

import com.peerpatch.app.security.JwtFilter;
import com.peerpatch.app.security.OAuth2SuccessHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Sets up application security, including JWT authentication for API requests
 * and GitHub OAuth2 login.
 *
 * @author karthicknathan
 * @since 10 Dec, 2026
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final OAuth2SuccessHandler successHandler;
    private final JwtFilter jwtFilter;

    public SecurityConfig(OAuth2SuccessHandler successHandler,
                          JwtFilter jwtFilter) {
        this.successHandler = successHandler;
        this.jwtFilter = jwtFilter;
    }

    /**
     * Configures the security rules, OAuth2 login, and JWT filter.
     *
     * @param http The {@link HttpSecurity} builder.
     *
     * @return The configured {@link SecurityFilterChain}.
     *
     * @throws Exception If the security configuration fails.
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        // API authentication uses JWTs, so we don't rely on CSRF protection for session-based authentication here.
        http.csrf(AbstractHttpConfigurer::disable)
                // OAuth2 needs a session to keep track of the state during the login handshake.
                .sessionManagement(s -> s.sessionCreationPolicy(
                        SessionCreationPolicy.IF_REQUIRED))
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/api/auth/**", "/oauth2/**", "/login/oauth2/**").permitAll()
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().permitAll())
                // The default OAuth2 user service is enough, so there's no need for a custom userInfoEndpoint.
                .oauth2Login(o -> o.successHandler(successHandler))
                // Return 401 for unauthenticated API requests instead of redirecting clients to a login page.
                .exceptionHandling(e -> e.authenticationEntryPoint(
                        new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}