package com.nearly.authentication;

import com.nearly.user.UserDocument;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 128) String password,
            @NotBlank @Size(min = 2, max = 80) String displayName,
            UserRole role
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RefreshRequest(String refreshToken) {}

    public record ForgotPasswordRequest(@NotBlank @Email String email) {}

    public record ResetPasswordRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 8, max = 128) String newPassword
    ) {}

    public record MessageResponse(String message) {}

    public record AuthUserDto(
            String id,
            String email,
            String displayName,
            UserRole role,
            UserStatus status,
            String businessId,
            UserDocument.UserPreferences preferences
    ) {
        public static AuthUserDto from(UserDocument doc) {
            return new AuthUserDto(
                    doc.getId(),
                    doc.getEmail(),
                    doc.getDisplayName(),
                    doc.getRole(),
                    doc.getStatus(),
                    doc.getBusinessId(),
                    doc.getPreferences()
            );
        }
    }

    public record AuthSessionResponse(
            String accessToken,
            String refreshToken,
            Instant expiresAt,
            AuthUserDto user
    ) {}
}
