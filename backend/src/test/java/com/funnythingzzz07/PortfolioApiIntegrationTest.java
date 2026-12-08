package com.funnythingzzz07;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class PortfolioApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void publicEndpointsReturnSeededUniverseAndHistoricalStats() throws Exception {
        mockMvc.perform(get("/api/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("ok"));

        mockMvc.perform(get("/api/projects"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(6));

        mockMvc.perform(get("/api/stats/latest"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.followers").value(8761))
            .andExpect(jsonPath("$.views7d").value(1100000));
    }

    @Test
    void adminEndpointsRejectUnauthenticatedAndAllowSignedInAdmin() throws Exception {
        mockMvc.perform(get("/api/admin/enquiries"))
            .andExpect(status().isForbidden());

        String enquiryPayload = """
            {
              "brandName": "Test Brand",
              "contactName": "Priya",
              "businessEmail": "priya@example.com",
              "websiteOrInstagram": "https://instagram.com/testbrand",
              "collaborationType": "Dedicated AI Reel",
              "budget": "INR 25,000 - 50,000",
              "message": "Interested in a Tamil AI storytelling collaboration for our upcoming launch."
            }
            """;

        mockMvc.perform(post("/api/enquiries")
                .contentType(MediaType.APPLICATION_JSON)
                .content(enquiryPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("NEW"));

        String loginPayload = """
            {
              "email": "admin@funnythingzzz07.local",
              "password": "ChangeMe123!"
            }
            """;

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginPayload))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andReturn();

        JsonNode json = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = json.get("token").asText();

        mockMvc.perform(get("/api/admin/enquiries")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].brandName").value("Test Brand"));
    }
}
