package com.peerpatch.app.security;

import com.peerpatch.app.config.CookieFactory;
import com.peerpatch.app.entity.User;
import com.peerpatch.app.service.RefreshTokenService;
import com.peerpatch.app.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;

/**
 * Handles the steps that follow a successful GitHub login. Creates or updates the user,
 * generates application tokens, and redirects the user back to the frontend.
 *
 * @author karthicknathan
 * @since 10 Dec, 2026
 */
@Component
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;
    private final CookieFactory cookieFactory;
    private final OAuth2AuthorizedClientService authorizedClients;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public OAuth2SuccessHandler(UserService userService,
                                JwtUtil jwtUtil,
                                RefreshTokenService refreshTokenService,
                                CookieFactory cookieFactory,
                                OAuth2AuthorizedClientService authorizedClients) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.refreshTokenService = refreshTokenService;
        this.cookieFactory = cookieFactory;
        this.authorizedClients = authorizedClients;
    }

    /**
     * Completes the login process after GitHub authenticates the user.
     *
     * @param req            Incoming OAuth2 callback request.
     * @param res            Response used to set the refresh cookie and redirect the user.
     * @param authentication Authentication details returned by Spring Security.
     *
     * @throws IOException If the redirect cannot be completed.
     */
    @Override
    public void onAuthenticationSuccess(HttpServletRequest req, HttpServletResponse res,
                                        Authentication authentication) throws IOException {
        OAuth2AuthenticationToken token = (OAuth2AuthenticationToken) authentication;
        Map<String, Object> gh = token.getPrincipal().getAttributes();

        // Spring stores the GitHub access token separately from the user's profile attributes.
        OAuth2AuthorizedClient client = authorizedClients.loadAuthorizedClient(
                token.getAuthorizedClientRegistrationId(), token.getName());

        User user = userService.upsertFromGithub(
                String.valueOf(gh.get("id")),
                (String) gh.get("login"),
                (String) gh.get("name"),
                (String) gh.get("email"),
                (String) gh.get("avatar_url"),
                client.getAccessToken().getTokenValue());

        String accessJwt = jwtUtil.generateToken(AppUser.from(user));
        String rawRefresh = refreshTokenService.createRefreshToken(user);
        // Keep the refresh token in an httpOnly cookie instead of exposing it to frontend JavaScript.
        res.addHeader(HttpHeaders.SET_COOKIE, cookieFactory.create(rawRefresh).toString());
        // The URL fragment stays in the browser, so the access token isn't sent in the HTTP redirect request.
        res.sendRedirect(frontendUrl + "/auth/callback#token=" + accessJwt);
    }
}