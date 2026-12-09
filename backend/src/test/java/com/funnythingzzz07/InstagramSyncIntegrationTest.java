package com.funnythingzzz07;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.funnythingzzz07.entity.ChannelStats;
import com.funnythingzzz07.repository.ChannelStatsRepository;
import com.funnythingzzz07.repository.InstagramMediaRepository;
import com.funnythingzzz07.service.InstagramGraphClient;
import com.funnythingzzz07.service.InstagramGraphClient.IgDailyInsightRow;
import com.funnythingzzz07.service.InstagramGraphClient.IgMediaItem;
import com.funnythingzzz07.service.InstagramGraphClient.IgMediaMetrics;
import com.funnythingzzz07.service.InstagramGraphClient.IgProfile;
import com.funnythingzzz07.service.InstagramSyncService;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@TestPropertySource(properties = {
    "app.instagram.access-token=SUPER_SECRET_TEST_TOKEN_DO_NOT_EXPOSE",
    "app.instagram.ig-user-id=17841400000000000",
    "app.supabase.service-role-key=SUPER_SECRET_SUPABASE_KEY_DO_NOT_EXPOSE",
    "app.windsor.auto-import=false"
})
class InstagramSyncIntegrationTest {

    @TestConfiguration
    static class StubGraphConfig {
        @Bean
        @Primary
        InstagramGraphClient stubInstagramGraphClient() {
            return new InstagramGraphClient() {
                @Override
                public List<IgConnectedPage> discoverConnectedAccounts(String accessToken) {
                    return List.of(
                        new IgConnectedPage("page_001", "Funnythingzzz07 Official", "17841400000000000", "funny_thingzzz_07")
                    );
                }

                @Override
                public IgProfile fetchProfile(String igUserId, String accessToken) {
                    return new IgProfile(
                        igUserId,
                        "funny_thingzzz_07",
                        "Funnythingzzz07",
                        "Tamil AI Videos + Entertainment",
                        "https://cdn.example.com/profile-avatar.jpg",
                        9420,
                        18,
                        42
                    );
                }

                @Override
                public List<IgMediaItem> fetchAllMediaPaginated(String igUserId, String accessToken) {
                    OffsetDateTime istEvening = OffsetDateTime.parse("2026-12-07T19:30:00+05:30");
                    return List.of(
                        new IgMediaItem(
                            "ig_reel_101",
                            "Mystery Bike Episode 12 #mysterybike #tamilai",
                            "VIDEO",
                            "REELS",
                            "https://cdn.example.com/mystery-bike-12.jpg",
                            null,
                            "https://www.instagram.com/reel/C9Mystery12/",
                            istEvening,
                            410L,
                            35L
                        ),
                        new IgMediaItem(
                            "ig_reel_102",
                            "Sheru Bhai Comedy Night #sherubhai",
                            "VIDEO",
                            "REELS",
                            "https://cdn.example.com/sheru-night.jpg",
                            null,
                            "https://www.instagram.com/reel/C9Sheru99/",
                            istEvening.minusDays(1),
                            290L,
                            19L
                        ),
                        new IgMediaItem(
                            "ig_reel_sponsored_999",
                            "Brand promo #sponsored #ad",
                            "VIDEO",
                            "REELS",
                            "https://cdn.example.com/sponsored.jpg",
                            null,
                            "https://www.instagram.com/reel/C9Ad999/",
                            istEvening.minusDays(2),
                            50L,
                            2L
                        )
                    );
                }

                @Override
                public IgMediaMetrics fetchMediaInsights(String mediaId, String mediaType, String productType, String accessToken) {
                    return switch (mediaId) {
                        case "ig_reel_101" -> new IgMediaMetrics(125_000L, 98_000L, 420L, 310L, 1_175L, 14_200L, 1_775_000_000L, null, null);
                        case "ig_reel_102" -> new IgMediaMetrics(75_000L, 61_000L, 180L, 140L, 629L, 11_000L, 825_000_000L, null, null);
                        default -> new IgMediaMetrics(10_000L, 8_000L, 5L, 4L, 61L, null, null, null, null);
                    };
                }

                @Override
                public List<IgStoryItem> fetchActiveStories(String igUserId, String accessToken) {
                    return List.of(
                        new IgStoryItem(
                            "ig_story_501",
                            "Behind the scenes",
                            "IMAGE",
                            null,
                            "https://cdn.example.com/story-501.jpg",
                            "https://www.instagram.com/stories/funny_thingzzz_07/501/",
                            OffsetDateTime.now(ZoneOffset.UTC).minusHours(3)
                        )
                    );
                }

                @Override
                public IgStoryMetrics fetchStoryInsights(String storyId, String accessToken) {
                    return new IgStoryMetrics(4_200L, 4_500L, 3_900L, 28L, 190L, 22L, 45L, 12L);
                }

                @Override
                public List<IgDailyInsightRow> fetchAccountDailyInsights(String igUserId, String accessToken, int days) {
                    LocalDate today = LocalDate.now(ZoneOffset.UTC);
                    return List.of(
                        new IgDailyInsightRow(today.minusDays(1), 50_000L, 38_000L, 610L, 2_100L),
                        new IgDailyInsightRow(today, 70_000L, 52_000L, 840L, 3_050L)
                    );
                }

                @Override
                public IgTokenRefreshResult refreshLongLivedToken(String accessToken, String appId, String appSecret) {
                    return null;
                }

                @Override
                public IgTokenRefreshResult exchangeOAuthCode(String code, String redirectUri, String appId, String appSecret) {
                    return new IgTokenRefreshResult("EXCHANGED_OAUTH_TOKEN", 5184000L);
                }
            };
        }
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private InstagramMediaRepository mediaRepo;

    @Autowired
    private ChannelStatsRepository statsRepo;

    @Autowired
    private InstagramSyncService syncService;

    @Test
    void syncImportsRealCoversDeduplicatesMediaComputesViewsAndNeverLeaksTokens() throws Exception {
        // Seed yesterday's API snapshot so daily follower delta calculates cleanly
        LocalDate yesterday = LocalDate.now(ZoneOffset.UTC).minusDays(1);
        if (statsRepo.findBySnapshotDate(yesterday).isEmpty()) {
            ChannelStats ySnap = new ChannelStats();
            ySnap.setSnapshotDate(yesterday);
            ySnap.setSource("INSTAGRAM_API");
            ySnap.setFollowersCount(9300);
            ySnap.setFollowers(9300);
            ySnap.setTotalSyncedMediaViews(150_000L);
            statsRepo.save(ySnap);
        }

        // Unauthenticated users cannot trigger sync or import media
        mockMvc.perform(post("/api/admin/sync/now"))
            .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/sync/status"))
            .andExpect(status().isForbidden());

        String token = loginAsAdmin();

        // Trigger sync twice to confirm NO duplicate instagram_media or snapshot rows are created
        mockMvc.perform(post("/api/admin/sync/now")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.apiAuthorized").value(true))
            .andExpect(jsonPath("$.lastSyncStatus").value("SUCCESS"))
            .andExpect(content().string(not(containsString("SUPER_SECRET_TEST_TOKEN_DO_NOT_EXPOSE"))))
            .andExpect(content().string(not(containsString("SUPER_SECRET_SUPABASE_KEY_DO_NOT_EXPOSE"))));

        syncService.syncNow("MANUAL");

        assertEquals(3, mediaRepo.count());

        // Public /api/media excludes sponsored post by default (2 published stories), preserves original URLs & categories
        mockMvc.perform(get("/api/media"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(2))
            .andExpect(jsonPath("$[0].originalThumbnailUrl").value("https://cdn.example.com/mystery-bike-12.jpg"))
            .andExpect(jsonPath("$[0].permalink").value("https://www.instagram.com/reel/C9Mystery12/"))
            .andExpect(jsonPath("$[0].category").value("Mystery Bike Stories"));

        // Category filtering works
        mockMvc.perform(get("/api/media").param("category", "Sheru Bhai"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].category").value("Sheru Bhai Stories"));

        // Analytics summary reflects followers, combined synced views (125000 + 75000 = 200000), and daily delta (9420 - 9300 = 120)
        mockMvc.perform(get("/api/analytics/summary"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.apiAuthorized").value(true))
            .andExpect(jsonPath("$.currentFollowers").value(9420))
            .andExpect(jsonPath("$.combinedSyncedMediaViews").value(200000))
            .andExpect(jsonPath("$.newFollowers").value(120))
            .andExpect(jsonPath("$.totalLikes").value(700))
            .andExpect(jsonPath("$.totalComments").value(54))
            .andExpect(jsonPath("$.totalShares").value(600))
            .andExpect(jsonPath("$.bestPerformingReel.instagramMediaId").value("ig_reel_101"))
            .andExpect(content().string(not(containsString("SUPER_SECRET_TEST_TOKEN_DO_NOT_EXPOSE"))));

        // Manual Reel import fallback works for Admin
        String manualPayload = """
            {
              "permalink": "https://www.instagram.com/reel/C9ManualBiryani/",
              "originalThumbnailUrl": "https://cdn.example.com/biryani-manual.jpg",
              "title": "Biryani World Special",
              "mediaType": "REELS",
              "category": "Biryani World",
              "currentViews": 10000,
              "isFeatured": true,
              "isPublished": true
            }
            """;

        mockMvc.perform(post("/api/admin/media/import")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(manualPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.category").value("Biryani World"));

        // Page discovery and connect-and-sync endpoint work and never leak tokens
        mockMvc.perform(post("/api/admin/sync/discover")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"accessToken\":\"EAAG_SAMPLE_TOKEN\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].igUsername").value("funny_thingzzz_07"))
            .andExpect(content().string(not(containsString("EAAG_SAMPLE_TOKEN"))));

        mockMvc.perform(post("/api/admin/sync/connect")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"accessToken\":\"EAAG_SAMPLE_TOKEN\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.apiAuthorized").value(true))
            .andExpect(jsonPath("$.connectedUsername").value("funny_thingzzz_07"))
            .andExpect(content().string(not(containsString("EAAG_SAMPLE_TOKEN"))));

        // Complete analytics overview, individual media, stories, posting times & leaderboards
        mockMvc.perform(get("/api/analytics/overview").param("preset", "all"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.profile.username").value("funny_thingzzz_07"))
            .andExpect(jsonPath("$.profile.resolvedProfilePictureUrl").value("https://cdn.example.com/profile-avatar.jpg"))
            .andExpect(jsonPath("$.totalReelViews.value").value(210000))
            .andExpect(jsonPath("$.totalStoryViews.value").value(4200));

        mockMvc.perform(get("/api/analytics/media").param("type", "REELS").param("sort", "views_desc"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(3))
            .andExpect(jsonPath("$[0].publishedTimeIst").value("07:30 PM IST"));

        mockMvc.perform(get("/api/analytics/stories"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].views").value(4200))
            .andExpect(jsonPath("$[0].tapsForward").value(190));

        mockMvc.perform(get("/api/analytics/posting-times"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.timezone").value("Asia/Kolkata (IST)"));

        mockMvc.perform(get("/api/analytics/leaderboards"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.topReelsByViews[0].instagramMediaId").value("ig_reel_101"));
    }

    private String loginAsAdmin() throws Exception {
        String loginPayload = """
            {
              "email": "admin@funnythingzzz07.local",
              "password": "ChangeMe123!"
            }
            """;
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginPayload))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }
}
