package com.nearly.authentication;

import com.nearly.common.HashUtil;
import com.nearly.config.NearlyProperties;
import com.nearly.exception.ApiException;
import com.nearly.security.JwtService;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class AuthService {
    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NearlyProperties properties;
    private final JavaMailSender mailSender;

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordResetTokenRepository resetTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            NearlyProperties properties,
            ObjectProvider<JavaMailSender> mailSenderProvider
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.resetTokenRepository = resetTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.properties = properties;
        this.mailSender = mailSenderProvider.getIfAvailable();
    }

    public AuthDtos.AuthSessionResponse register(AuthDtos.RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("EMAIL_EXISTS", "An account with this email already exists.");
        }

        UserRole requestedRole = request.role() != null ? request.role() : UserRole.CUSTOMER;
        if (requestedRole != UserRole.CUSTOMER && requestedRole != UserRole.MERCHANT_OWNER) {
            throw ApiException.forbidden("Self-registration is limited to customer and merchant owner accounts.");
        }

        UserDocument user = new UserDocument();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setDisplayName(request.displayName().trim());
        user.setRole(requestedRole);
        user.setStatus(UserStatus.ACTIVE);
        user = userRepository.save(user);

        return issueSession(user, UUID.randomUUID().toString());
    }

    public AuthDtos.AuthSessionResponse login(AuthDtos.LoginRequest request) {
        UserDocument user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password."));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw ApiException.unauthorized("Invalid email or password.");
        }

        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw ApiException.forbidden("This account is currently suspended.");
        }

        return issueSession(user, UUID.randomUUID().toString());
    }

    public AuthDtos.AuthSessionResponse refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw ApiException.unauthorized("Refresh token is required.");
        }

        String hash = HashUtil.sha256Hex(rawRefreshToken);
        RefreshTokenDocument existing = refreshTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> ApiException.unauthorized("Invalid refresh token."));

        // Reuse detection: if an already-used or revoked token is presented, revoke the entire family
        if (existing.isUsed() || existing.isRevoked()) {
            revokeFamily(existing.getFamilyId());
            throw ApiException.unauthorized("Refresh token reuse detected. Session revoked.");
        }

        if (existing.getExpiresAt().isBefore(Instant.now())) {
            existing.setRevoked(true);
            refreshTokenRepository.save(existing);
            throw ApiException.unauthorized("Refresh token expired.");
        }

        UserDocument user = userRepository.findById(existing.getUserId())
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists."));
        if (user.getStatus() == UserStatus.SUSPENDED) {
            revokeFamily(existing.getFamilyId());
            throw ApiException.forbidden("Account is suspended.");
        }

        existing.setUsed(true);
        refreshTokenRepository.save(existing);

        return issueSession(user, existing.getFamilyId());
    }

    public void logout(String userId, String rawRefreshToken) {
        if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
            refreshTokenRepository.findByTokenHash(HashUtil.sha256Hex(rawRefreshToken))
                    .ifPresent(doc -> revokeFamily(doc.getFamilyId()));
        }
        if (userId != null) {
            List<RefreshTokenDocument> tokens = refreshTokenRepository.findByUserId(userId);
            tokens.forEach(t -> t.setRevoked(true));
            refreshTokenRepository.saveAll(tokens);
        }
    }

    public AuthDtos.MessageResponse forgotPassword(AuthDtos.ForgotPasswordRequest request) {
        userRepository.findByEmailIgnoreCase(request.email().trim()).ifPresent(user -> {
            String rawToken = HashUtil.generateOpaqueToken(24);
            PasswordResetTokenDocument resetDoc = new PasswordResetTokenDocument();
            resetDoc.setUserId(user.getId());
            resetDoc.setTokenHash(HashUtil.sha256Hex(rawToken));
            resetDoc.setExpiresAt(Instant.now().plusSeconds(1800));
            resetTokenRepository.save(resetDoc);

            if (mailSender != null) {
                try {
                    SimpleMailMessage mail = new SimpleMailMessage();
                    mail.setTo(user.getEmail());
                    mail.setSubject("NEARLY Password Reset");
                    mail.setText("Use this reset token within 30 minutes: " + rawToken);
                    mailSender.send(mail);
                } catch (Exception ex) {
                    log.warn("Unable to dispatch reset email for userId={}: {}", user.getId(), ex.getMessage());
                }
            } else {
                log.info("Password reset token generated for userId={} (mail sender not configured)", user.getId());
            }
        });
        return new AuthDtos.MessageResponse(
                "If an account exists for that email, password reset instructions have been issued.");
    }

    public AuthDtos.MessageResponse resetPassword(AuthDtos.ResetPasswordRequest request) {
        String hash = HashUtil.sha256Hex(request.token().trim());
        PasswordResetTokenDocument resetDoc = resetTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> ApiException.badRequest("INVALID_RESET_TOKEN", "Invalid or expired reset token."));

        if (resetDoc.isUsed() || resetDoc.getExpiresAt().isBefore(Instant.now())) {
            throw ApiException.badRequest("INVALID_RESET_TOKEN", "Reset token has expired or already been used.");
        }

        UserDocument user = userRepository.findById(resetDoc.getUserId())
                .orElseThrow(() -> ApiException.notFound("User account not found."));

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        resetDoc.setUsed(true);
        resetTokenRepository.save(resetDoc);

        // Revoke existing sessions on password change
        List<RefreshTokenDocument> active = refreshTokenRepository.findByUserId(user.getId());
        active.forEach(t -> t.setRevoked(true));
        refreshTokenRepository.saveAll(active);

        return new AuthDtos.MessageResponse("Your password has been updated.");
    }

    private AuthDtos.AuthSessionResponse issueSession(UserDocument user, String familyId) {
        String accessToken = jwtService.generateAccessToken(user);
        Instant accessExpiry = jwtService.calculateAccessExpiry();

        String rawRefreshToken = HashUtil.generateOpaqueToken(32);
        RefreshTokenDocument refreshDoc = new RefreshTokenDocument();
        refreshDoc.setTokenHash(HashUtil.sha256Hex(rawRefreshToken));
        refreshDoc.setUserId(user.getId());
        refreshDoc.setFamilyId(familyId);
        refreshDoc.setExpiresAt(Instant.now().plusMillis(properties.security().jwtRefreshExpirationMs()));
        refreshTokenRepository.save(refreshDoc);

        return new AuthDtos.AuthSessionResponse(
                accessToken,
                rawRefreshToken,
                accessExpiry,
                AuthDtos.AuthUserDto.from(user)
        );
    }

    private void revokeFamily(String familyId) {
        List<RefreshTokenDocument> family = refreshTokenRepository.findByFamilyId(familyId);
        family.forEach(t -> t.setRevoked(true));
        refreshTokenRepository.saveAll(family);
    }
}
