package com.nearly.security;

import com.nearly.admin.AdminController;
import com.nearly.admin.AdminService;
import com.nearly.config.NearlyProperties;
import com.nearly.customer.CustomerController;
import com.nearly.customer.CustomerService;
import com.nearly.merchant.MerchantController;
import com.nearly.merchant.MerchantService;
import com.nearly.analytics.AnalyticsService;
import com.nearly.redemption.RedemptionService;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {AdminController.class, MerchantController.class, CustomerController.class})
@Import({SecurityConfig.class, JwtService.class, JwtAuthenticationFilter.class, RateLimitFilter.class, RateLimitingService.class})
@EnableConfigurationProperties(NearlyProperties.class)
class SecurityAuthorizationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private UserRepository userRepository;
    @MockitoBean
    private AdminService adminService;
    @MockitoBean
    private MerchantService merchantService;
    @MockitoBean
    private AnalyticsService analyticsService;
    @MockitoBean
    private CustomerService customerService;
    @MockitoBean
    private RedemptionService redemptionService;

    @Test
    void unauthenticatedRequestToProtectedEndpointReturns401() throws Exception {
        mockMvc.perform(get("/api/v1/customers/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void customerCannotCallAdminOrMerchantEndpoints() throws Exception {
        String token = mockUserAndIssueToken("cust-1", UserRole.CUSTOMER);

        mockMvc.perform(get("/api/v1/admin/plans").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/merchant/analytics").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void merchantCannotCallAdminEndpoints() throws Exception {
        String token = mockUserAndIssueToken("merch-1", UserRole.MERCHANT_OWNER);

        mockMvc.perform(get("/api/v1/admin/verifications").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/admin/plans").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanAccessAdminPlansEndpoint() throws Exception {
        String token = mockUserAndIssueToken("admin-1", UserRole.ADMIN);
        when(adminService.getAllPlans()).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/admin/plans").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    private String mockUserAndIssueToken(String id, UserRole role) {
        UserDocument user = new UserDocument();
        user.setId(id);
        user.setEmail(id + "@nearly.local");
        user.setDisplayName(id);
        user.setRole(role);
        user.setStatus(UserStatus.ACTIVE);
        when(userRepository.findById(id)).thenReturn(Optional.of(user));
        return jwtService.generateAccessToken(user);
    }
}
