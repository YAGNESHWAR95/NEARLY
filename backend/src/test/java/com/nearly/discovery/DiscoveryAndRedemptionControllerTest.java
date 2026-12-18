package com.nearly.discovery;

import com.nearly.category.CategoryDocument;
import com.nearly.config.NearlyProperties;
import com.nearly.exception.ApiException;
import com.nearly.exception.GlobalExceptionHandler;
import com.nearly.redemption.RedemptionController;
import com.nearly.redemption.RedemptionService;
import com.nearly.security.*;
import com.nearly.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {DiscoveryController.class, RedemptionController.class})
@Import({
        SecurityConfig.class,
        JwtService.class,
        JwtAuthenticationFilter.class,
        RateLimitFilter.class,
        RateLimitingService.class,
        GlobalExceptionHandler.class
})
@EnableConfigurationProperties(NearlyProperties.class)
class DiscoveryAndRedemptionControllerTest {

    @Autowired private MockMvc mockMvc;

    @MockitoBean private DiscoveryService discoveryService;
    @MockitoBean private RedemptionService redemptionService;
    @MockitoBean private UserRepository userRepository;

    @Test
    void nearbyDiscoveryIsPublicAndReturnsExpectedContract() throws Exception {
        when(discoveryService.getNearby(any(), any(), any(), any(), any(), any(Integer.class)))
                .thenReturn(new DiscoveryDtos.NearbyDiscoveryResponse(
                        List.of(), List.of(), List.of(), 1, false, "Indiranagar"));

        mockMvc.perform(get("/api/v1/discovery/nearby").param("area", "Indiranagar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.appliedArea").value("Indiranagar"))
                .andExpect(jsonPath("$.page").value(1));
    }

    @Test
    void invalidCoordinatesReturnStructured400Error() throws Exception {
        when(discoveryService.getNearby(any(), any(), any(), any(), any(), any(Integer.class)))
                .thenThrow(ApiException.badRequest("INVALID_COORDINATES", "Invalid coordinates."));

        mockMvc.perform(get("/api/v1/discovery/nearby")
                        .param("lat", "120")
                        .param("lng", "77.6"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_COORDINATES"))
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void categoriesEndpointReturnsActiveCategories() throws Exception {
        CategoryDocument cat = new CategoryDocument();
        cat.setSlug("restaurants-cafes");
        cat.setName("Restaurants & Cafes");
        when(discoveryService.getCategories()).thenReturn(List.of(cat));

        mockMvc.perform(get("/api/v1/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Restaurants & Cafes"));
    }
}
