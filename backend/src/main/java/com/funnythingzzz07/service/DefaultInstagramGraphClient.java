package com.funnythingzzz07.service;

import com.fasterxml.jackson.databind.JsonNode;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.TreeMap;
import java.util.function.Supplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

@Component
public class DefaultInstagramGraphClient implements InstagramGraphClient {

    private static final Logger log = LoggerFactory.getLogger(DefaultInstagramGraphClient.class);

    private final RestClient restClient;
    private final String baseUrl;
    private final String apiVersion;

    public DefaultInstagramGraphClient(
        @Value("${app.instagram.graph-base-url:https://graph.facebook.com}") String baseUrl,
        @Value("${app.instagram.api-version:v21.0}") String apiVersion
    ) {
        this.baseUrl = baseUrl.replaceAll("/+$", "");
        this.apiVersion = apiVersion.trim();
        this.restClient = RestClient.builder()
            .requestFactory(new SimpleClientHttpRequestFactory())
            .build();
    }

    @Override
    public List<IgConnectedPage> discoverConnectedAccounts(String accessToken) {
        String url = String.format(
            "%s/%s/me/accounts?fields=id,name,instagram_business_account{id,username}&access_token=%s",
            baseUrl, apiVersion, encode(accessToken)
        );
        JsonNode root = executeWithRetry(() -> restClient.get().uri(url).retrieve().body(JsonNode.class));
        List<IgConnectedPage> pages = new ArrayList<>();
        if (root == null || !root.has("data")) {
            return pages;
        }
        for (JsonNode page : root.get("data")) {
            JsonNode ig = page.path("instagram_business_account");
            if (ig.isMissingNode() || !ig.hasNonNull("id")) {
                continue;
            }
            pages.add(new IgConnectedPage(
                page.path("id").asText(),
                page.path("name").asText(""),
                ig.path("id").asText(),
                ig.path("username").asText("")
            ));
        }
        return pages;
    }

    @Override
    public IgProfile fetchProfile(String igUserId, String accessToken) {
        String url = String.format(
            "%s/%s/%s?fields=id,username,name,biography,profile_picture_url,followers_count,follows_count,media_count&access_token=%s",
            baseUrl, apiVersion, igUserId, encode(accessToken)
        );
        JsonNode root = executeWithRetry(() -> restClient.get().uri(url).retrieve().body(JsonNode.class));
        if (root == null) {
            throw new InstagramApiException("Empty profile response from Instagram Graph API", 502, false, false);
        }
        return new IgProfile(
            root.path("id").asText(igUserId),
            root.path("username").asText("funny_thingzzz_07"),
            root.hasNonNull("name") ? root.get("name").asText() : "Funnythingzzz07",
            root.hasNonNull("biography") ? root.get("biography").asText() : null,
            root.hasNonNull("profile_picture_url") ? root.get("profile_picture_url").asText() : null,
            root.hasNonNull("followers_count") ? root.get("followers_count").asInt() : null,
            root.hasNonNull("follows_count") ? root.get("follows_count").asInt() : null,
            root.hasNonNull("media_count") ? root.get("media_count").asInt() : null
        );
    }

    @Override
    public List<IgMediaItem> fetchAllMediaPaginated(String igUserId, String accessToken) {
        List<IgMediaItem> results = new ArrayList<>();
        String nextUrl = String.format(
            "%s/%s/%s/media?fields=id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=50&access_token=%s",
            baseUrl, apiVersion, igUserId, encode(accessToken)
        );

        int safetyMaxPages = 100;
        int pageCount = 0;
        while (nextUrl != null && pageCount < safetyMaxPages) {
            pageCount++;
            final String pageUrl = nextUrl;
            JsonNode root = executeWithRetry(() -> restClient.get().uri(pageUrl).retrieve().body(JsonNode.class));
            if (root == null || !root.has("data")) {
                break;
            }
            for (JsonNode item : root.get("data")) {
                OffsetDateTime publishedAt = null;
                if (item.hasNonNull("timestamp")) {
                    publishedAt = OffsetDateTime.parse(item.get("timestamp").asText());
                }
                results.add(new IgMediaItem(
                    item.path("id").asText(),
                    item.hasNonNull("caption") ? item.get("caption").asText() : null,
                    item.path("media_type").asText("VIDEO"),
                    item.hasNonNull("media_product_type") ? item.get("media_product_type").asText() : null,
                    item.hasNonNull("thumbnail_url") ? item.get("thumbnail_url").asText() : null,
                    item.hasNonNull("media_url") ? item.get("media_url").asText() : null,
                    item.path("permalink").asText(),
                    publishedAt,
                    item.hasNonNull("like_count") ? item.get("like_count").asLong() : null,
                    item.hasNonNull("comments_count") ? item.get("comments_count").asLong() : null
                ));
            }
            nextUrl = root.path("paging").hasNonNull("next") ? root.get("paging").get("next").asText() : null;
        }
        return results;
    }

    @Override
    public IgMediaMetrics fetchMediaInsights(String mediaId, String mediaType, String productType, String accessToken) {
        boolean isReel = "REELS".equalsIgnoreCase(productType) || "REELS".equalsIgnoreCase(mediaType);
        String fullMetrics = isReel
            ? "views,reach,saved,shares,total_interactions,ig_reels_avg_watch_time,ig_reels_video_view_total_time"
            : "views,reach,saved,shares,total_interactions";

        try {
            String url = String.format(
                "%s/%s/%s/insights?metric=%s&access_token=%s",
                baseUrl, apiVersion, mediaId, fullMetrics, encode(accessToken)
            );
            JsonNode root = executeWithRetry(() -> restClient.get().uri(url).retrieve().body(JsonNode.class));
            return extractMediaMetrics(root);
        } catch (InstagramApiException ex) {
            if (ex.isTokenExpired() || ex.isRateLimited()) {
                throw ex;
            }
            log.debug("Full insights failed for {} ({}), trying basic views/reach/saved fallback", mediaId, ex.getMessage());
            try {
                String fallbackUrl = String.format(
                    "%s/%s/%s/insights?metric=views,reach,saved&access_token=%s",
                    baseUrl, apiVersion, mediaId, encode(accessToken)
                );
                JsonNode root = executeWithRetry(() -> restClient.get().uri(fallbackUrl).retrieve().body(JsonNode.class));
                return extractMediaMetrics(root);
            } catch (InstagramApiException ignored) {
                return new IgMediaMetrics(null, null, null, null, null, null, null, null, null);
            }
        }
    }

    @Override
    public List<IgStoryItem> fetchActiveStories(String igUserId, String accessToken) {
        List<IgStoryItem> stories = new ArrayList<>();
        String nextUrl = String.format(
            "%s/%s/%s/stories?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=50&access_token=%s",
            baseUrl, apiVersion, igUserId, encode(accessToken)
        );
        try {
            while (nextUrl != null) {
                final String pageUrl = nextUrl;
                JsonNode root = executeWithRetry(() -> restClient.get().uri(pageUrl).retrieve().body(JsonNode.class));
                if (root == null || !root.has("data")) {
                    break;
                }
                for (JsonNode item : root.get("data")) {
                    OffsetDateTime publishedAt = null;
                    if (item.hasNonNull("timestamp")) {
                        publishedAt = OffsetDateTime.parse(item.get("timestamp").asText());
                    }
                    stories.add(new IgStoryItem(
                        item.path("id").asText(),
                        item.hasNonNull("caption") ? item.get("caption").asText() : null,
                        item.path("media_type").asText("IMAGE"),
                        item.hasNonNull("thumbnail_url") ? item.get("thumbnail_url").asText() : null,
                        item.hasNonNull("media_url") ? item.get("media_url").asText() : null,
                        item.hasNonNull("permalink") ? item.get("permalink").asText() : null,
                        publishedAt
                    ));
                }
                nextUrl = root.path("paging").hasNonNull("next") ? root.get("paging").get("next").asText() : null;
            }
        } catch (InstagramApiException ex) {
            if (ex.isTokenExpired() || ex.isRateLimited()) {
                throw ex;
            }
            log.warn("Could not fetch active stories: {}", ex.getMessage());
        }
        return stories;
    }

    @Override
    public IgStoryMetrics fetchStoryInsights(String storyId, String accessToken) {
        try {
            String url = String.format(
                "%s/%s/%s/insights?metric=views,reach,replies,taps_forward,taps_back,exits&access_token=%s",
                baseUrl, apiVersion, storyId, encode(accessToken)
            );
            JsonNode root = executeWithRetry(() -> restClient.get().uri(url).retrieve().body(JsonNode.class));
            return extractStoryMetrics(root);
        } catch (InstagramApiException ex) {
            if (ex.isTokenExpired() || ex.isRateLimited()) {
                throw ex;
            }
            try {
                String fallback = String.format(
                    "%s/%s/%s/insights?metric=impressions,reach,replies,taps_forward,taps_back,exits&access_token=%s",
                    baseUrl, apiVersion, storyId, encode(accessToken)
                );
                JsonNode root = executeWithRetry(() -> restClient.get().uri(fallback).retrieve().body(JsonNode.class));
                return extractStoryMetrics(root);
            } catch (InstagramApiException ignored) {
                return new IgStoryMetrics(null, null, null, null, null, null, null, null);
            }
        }
    }

    @Override
    public List<IgDailyInsightRow> fetchAccountDailyInsights(String igUserId, String accessToken, int days) {
        long untilEpoch = Instant.now().getEpochSecond();
        long sinceEpoch = Instant.now().minusSeconds((long) days * 86_400L).getEpochSecond();

        String url = String.format(
            "%s/%s/%s/insights?metric=views,reach,profile_views,accounts_engaged&period=day&since=%d&until=%d&access_token=%s",
            baseUrl, apiVersion, igUserId, sinceEpoch, untilEpoch, encode(accessToken)
        );
        try {
            JsonNode root = executeWithRetry(() -> restClient.get().uri(url).retrieve().body(JsonNode.class));
            return parseDailyInsights(root);
        } catch (InstagramApiException ex) {
            if (ex.isTokenExpired() || ex.isRateLimited()) {
                throw ex;
            }
            try {
                String fallback = String.format(
                    "%s/%s/%s/insights?metric=views,reach&period=day&since=%d&until=%d&access_token=%s",
                    baseUrl, apiVersion, igUserId, sinceEpoch, untilEpoch, encode(accessToken)
                );
                JsonNode root = executeWithRetry(() -> restClient.get().uri(fallback).retrieve().body(JsonNode.class));
                return parseDailyInsights(root);
            } catch (InstagramApiException ignored) {
                log.warn("Account daily insights unavailable: {}", ex.getMessage());
                return List.of();
            }
        }
    }

    @Override
    public IgTokenRefreshResult refreshLongLivedToken(String accessToken, String appId, String appSecret) {
        if (appId == null || appId.isBlank() || appSecret == null || appSecret.isBlank()) {
            return null;
        }
        String url = String.format(
            "%s/%s/oauth/access_token?grant_type=fb_exchange_token&client_id=%s&client_secret=%s&fb_exchange_token=%s",
            baseUrl, apiVersion, encode(appId), encode(appSecret), encode(accessToken)
        );
        return executeTokenCall(url);
    }

    @Override
    public IgTokenRefreshResult exchangeOAuthCode(String code, String redirectUri, String appId, String appSecret) {
        if (appId == null || appId.isBlank() || appSecret == null || appSecret.isBlank()) {
            return null;
        }
        String url = String.format(
            "%s/%s/oauth/access_token?client_id=%s&redirect_uri=%s&client_secret=%s&code=%s",
            baseUrl, apiVersion, encode(appId), encode(redirectUri), encode(appSecret), encode(code)
        );
        return executeTokenCall(url);
    }

    private IgTokenRefreshResult executeTokenCall(String url) {
        JsonNode root = executeWithRetry(() -> restClient.get().uri(url).retrieve().body(JsonNode.class));
        if (root == null || !root.hasNonNull("access_token")) {
            return null;
        }
        return new IgTokenRefreshResult(
            root.get("access_token").asText(),
            root.hasNonNull("expires_in") ? root.get("expires_in").asLong() : null
        );
    }

    private IgMediaMetrics extractMediaMetrics(JsonNode root) {
        Long views = null, reach = null, shares = null, saved = null, interactions = null,
             avgWatch = null, totalWatch = null, followerReach = null, nonFollowerReach = null;
        if (root != null && root.has("data")) {
            for (JsonNode metric : root.get("data")) {
                String name = metric.path("name").asText();
                JsonNode values = metric.path("values");
                if (!values.isArray() || values.isEmpty() || !values.get(0).hasNonNull("value")) {
                    continue;
                }
                long val = values.get(0).get("value").asLong();
                switch (name) {
                    case "views", "plays" -> views = val;
                    case "reach" -> reach = val;
                    case "shares" -> shares = val;
                    case "saved" -> saved = val;
                    case "total_interactions" -> interactions = val;
                    case "ig_reels_avg_watch_time" -> avgWatch = val;
                    case "ig_reels_video_view_total_time" -> totalWatch = val;
                    default -> {}
                }
            }
        }
        return new IgMediaMetrics(views, reach, shares, saved, interactions, avgWatch, totalWatch, followerReach, nonFollowerReach);
    }

    private IgStoryMetrics extractStoryMetrics(JsonNode root) {
        Long views = null, impressions = null, reach = null, replies = null,
             tapsForward = null, tapsBack = null, exits = null, linkClicks = null;
        if (root != null && root.has("data")) {
            for (JsonNode metric : root.get("data")) {
                String name = metric.path("name").asText();
                JsonNode values = metric.path("values");
                if (!values.isArray() || values.isEmpty() || !values.get(0).hasNonNull("value")) {
                    continue;
                }
                long val = values.get(0).get("value").asLong();
                switch (name) {
                    case "views" -> views = val;
                    case "impressions" -> impressions = val;
                    case "reach" -> reach = val;
                    case "replies" -> replies = val;
                    case "taps_forward" -> tapsForward = val;
                    case "taps_back" -> tapsBack = val;
                    case "exits" -> exits = val;
                    case "navigation" -> linkClicks = val;
                    default -> {}
                }
            }
        }
        return new IgStoryMetrics(views, impressions, reach, replies, tapsForward, tapsBack, exits, linkClicks);
    }

    private List<IgDailyInsightRow> parseDailyInsights(JsonNode root) {
        if (root == null || !root.has("data")) {
            return List.of();
        }
        var byDate = new TreeMap<LocalDate, long[]>();
        for (JsonNode metric : root.get("data")) {
            String name = metric.path("name").asText();
            for (JsonNode v : metric.path("values")) {
                if (!v.hasNonNull("end_time") || !v.hasNonNull("value")) {
                    continue;
                }
                LocalDate date = OffsetDateTime.parse(v.get("end_time").asText())
                    .withOffsetSameInstant(ZoneOffset.UTC)
                    .toLocalDate();
                long[] quad = byDate.computeIfAbsent(date, ignored -> new long[]{-1L, -1L, -1L, -1L});
                switch (name) {
                    case "views" -> quad[0] = v.get("value").asLong();
                    case "reach" -> quad[1] = v.get("value").asLong();
                    case "profile_views" -> quad[2] = v.get("value").asLong();
                    case "accounts_engaged" -> quad[3] = v.get("value").asLong();
                    default -> {}
                }
            }
        }
        List<IgDailyInsightRow> rows = new ArrayList<>();
        byDate.forEach((date, q) -> rows.add(new IgDailyInsightRow(
            date,
            q[0] >= 0 ? q[0] : null,
            q[1] >= 0 ? q[1] : null,
            q[2] >= 0 ? q[2] : null,
            q[3] >= 0 ? q[3] : null
        )));
        return rows;
    }

    private String encode(String raw) {
        return URLEncoder.encode(raw != null ? raw : "", StandardCharsets.UTF_8);
    }

    private <T> T executeWithRetry(Supplier<T> call) {
        int maxAttempts = 3;
        long backoffMs = 800L;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return call.get();
            } catch (RestClientResponseException ex) {
                String body = ex.getResponseBodyAsString();
                int status = ex.getStatusCode().value();
                boolean rateLimited = status == 429 || body.contains("\"code\":4") || body.contains("\"code\":17")
                    || body.contains("\"code\":32") || body.contains("\"code\":613");
                boolean tokenExpired = status == 401 || body.contains("\"code\":190");

                if (tokenExpired) {
                    throw new InstagramApiException("Instagram access token expired or invalid: " + body, status, false, true);
                }
                if (rateLimited && attempt == maxAttempts) {
                    throw new InstagramApiException("Instagram API rate limit reached: " + body, status, true, false);
                }
                if ((status >= 500 || rateLimited) && attempt < maxAttempts) {
                    sleepQuietly(backoffMs * attempt);
                    continue;
                }
                throw new InstagramApiException("Instagram Graph API error (" + status + "): " + body, status, rateLimited, false);
            } catch (Exception ex) {
                if (attempt < maxAttempts) {
                    sleepQuietly(backoffMs * attempt);
                    continue;
                }
                throw new InstagramApiException("Instagram Graph API network error: " + ex.getMessage(), 503, false, false);
            }
        }
        throw new InstagramApiException("Instagram Graph API retry exhausted", 503, false, false);
    }

    private void sleepQuietly(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
        }
    }
}
