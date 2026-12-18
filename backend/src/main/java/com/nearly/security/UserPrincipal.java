package com.nearly.security;

import com.nearly.user.UserDocument;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

public class UserPrincipal implements UserDetails {
    private final String id;
    private final String email;
    private final String passwordHash;
    private final String displayName;
    private final UserRole role;
    private final UserStatus status;
    private final String businessId;

    public UserPrincipal(UserDocument doc) {
        this.id = doc.getId();
        this.email = doc.getEmail();
        this.passwordHash = doc.getPasswordHash();
        this.displayName = doc.getDisplayName();
        this.role = doc.getRole();
        this.status = doc.getStatus();
        this.businessId = doc.getBusinessId();
    }

    public String getId() { return id; }
    public String getEmail() { return email; }
    public String getDisplayName() { return displayName; }
    public UserRole getRole() { return role; }
    public UserStatus getStatus() { return status; }
    public String getBusinessId() { return businessId; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        List<GrantedAuthority> auths = new ArrayList<>();
        auths.add(new SimpleGrantedAuthority("ROLE_" + role.name()));
        if (role.isMerchantRole()) {
            auths.add(new SimpleGrantedAuthority("ROLE_MERCHANT"));
        }
        return auths;
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonLocked() {
        return status == UserStatus.ACTIVE;
    }

    @Override
    public boolean isEnabled() {
        return status == UserStatus.ACTIVE;
    }
}
