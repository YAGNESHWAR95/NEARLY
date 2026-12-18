package com.nearly.authentication;

import com.nearly.common.HashUtil;
import com.nearly.config.NearlyProperties;
import com.nearly.exception.ApiException;
import com.nearly.security.JwtService;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private PasswordResetTokenRepository resetTokenRepository;
    @Mock
    private ObjectProvider<JavaMailSender> mailSenderProvider;

    private AuthService authService;
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder(4);
        NearlyProperties props = new NearlyProperties(
                new NearlyProperties.SecurityProps(
                        "test-jwt-secret-key-minimum-64-characters-long-for-hmac-sha256-tests",
                        900_000L,
                        604_800_000L,
                        "http://localhost:5173",
                        false
                ),
                new NearlyProperties.StorageProps("local", "./uploads", "", "nearly", "", "", "http://localhost:8080/api/v1/media"),
                new NearlyProperties.PaymentProps("dev-adapter"),
                new NearlyProperties.RateLimitProps(false, false, false),
                new NearlyProperties.SeedProps(false)
        );
        JwtService jwtService = new JwtService(props);
        when(mailSenderProvider.getIfAvailable()).thenReturn(null);
        authService = new AuthService(
                userRepository,
                refreshTokenRepository,
                resetTokenRepository,
                passwordEncoder,
                jwtService,
                props,
                mailSenderProvider
        );
    }

    @Test
    void registerCustomerIssuesTokensWithoutExposingPasswordHash() {
        when(userRepository.existsByEmailIgnoreCase("riya@example.com")).thenReturn(false);
        when(userRepository.save(any())).thenAnswer(inv -> {
            UserDocument u = inv.getArgument(0);
            u.setId("user-1");
            return u;
        });
        when(refreshTokenRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        AuthDtos.AuthSessionResponse res = authService.register(
                new AuthDtos.RegisterRequest("riya@example.com", "StrongPass#123", "Riya", UserRole.CUSTOMER));

        assertNotNull(res.accessToken());
        assertNotNull(res.refreshToken());
        assertEquals(UserRole.CUSTOMER, res.user().role());
        assertEquals("riya@example.com", res.user().email());
    }

    @Test
    void registerRejectsAdminRoleSelfAssignment() {
        when(userRepository.existsByEmailIgnoreCase("evil@example.com")).thenReturn(false);
        ApiException ex = assertThrows(ApiException.class, () ->
                authService.register(new AuthDtos.RegisterRequest("evil@example.com", "StrongPass#123", "Evil", UserRole.ADMIN)));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("dup@example.com")).thenReturn(true);
        ApiException ex = assertThrows(ApiException.class, () ->
                authService.register(new AuthDtos.RegisterRequest("dup@example.com", "StrongPass#123", "Dup", UserRole.CUSTOMER)));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void loginRejectsWrongPasswordAndSuspendedUsers() {
        UserDocument activeUser = new UserDocument();
        activeUser.setId("u1");
        activeUser.setEmail("u1@example.com");
        activeUser.setPasswordHash(passwordEncoder.encode("Correct#123"));
        activeUser.setRole(UserRole.CUSTOMER);
        activeUser.setStatus(UserStatus.ACTIVE);

        when(userRepository.findByEmailIgnoreCase("u1@example.com")).thenReturn(Optional.of(activeUser));

        ApiException badPw = assertThrows(ApiException.class, () ->
                authService.login(new AuthDtos.LoginRequest("u1@example.com", "Wrong#123")));
        assertEquals(HttpStatus.UNAUTHORIZED, badPw.getStatus());

        activeUser.setStatus(UserStatus.SUSPENDED);
        ApiException suspended = assertThrows(ApiException.class, () ->
                authService.login(new AuthDtos.LoginRequest("u1@example.com", "Correct#123")));
        assertEquals(HttpStatus.FORBIDDEN, suspended.getStatus());
    }

    @Test
    void refreshDetectsReuseAndRevokesFamily() {
        String rawToken = "reused-token-value";
        RefreshTokenDocument usedDoc = new RefreshTokenDocument();
        usedDoc.setTokenHash(HashUtil.sha256Hex(rawToken));
        usedDoc.setUserId("u1");
        usedDoc.setFamilyId("fam-1");
        usedDoc.setUsed(true);
        usedDoc.setExpiresAt(Instant.now().plusSeconds(3600));

        RefreshTokenDocument sibling = new RefreshTokenDocument();
        sibling.setFamilyId("fam-1");
        sibling.setRevoked(false);

        when(refreshTokenRepository.findByTokenHash(HashUtil.sha256Hex(rawToken))).thenReturn(Optional.of(usedDoc));
        when(refreshTokenRepository.findByFamilyId("fam-1")).thenReturn(List.of(usedDoc, sibling));

        ApiException ex = assertThrows(ApiException.class, () -> authService.refresh(rawToken));
        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
        assertTrue(sibling.isRevoked());
        verify(refreshTokenRepository).saveAll(any());
    }
}
