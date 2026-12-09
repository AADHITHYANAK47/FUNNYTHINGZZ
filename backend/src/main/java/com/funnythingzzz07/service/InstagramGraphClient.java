package com.funnythingzzz07.service;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

public interface InstagramGraphClient {

    record IgProfile(
        String id,
        String username,
        String name,
        String biography,
        String profilePictureUrl,
        Integer followersCount,
        Integer followsCount,
        Integer mediaCount
    ) {}

    record IgMediaItem(
        String id,
        String caption,
        String mediaType,
        String mediaProductType,
        String thumbnailUrl,
        String mediaUrl,
        String permalink,
        OffsetDateTime publishedAt,
        Long likeCount,
        Long commentsCount
    ) {}

    record IgMediaMetrics(
        Long views,
        Long reach,
        Long shares,
        Long saved,
        Long totalInteractions,
        Long avgWatchTimeMs,
        Long totalWatchTimeMs,
        Long followerReach,
        Long nonFollowerReach
    ) {}

    record IgStoryItem(
        String id,
        String caption,
        String mediaType,
        String thumbnailUrl,
        String mediaUrl,
        String permalink,
        OffsetDateTime publishedAt
    ) {}

    record IgStoryMetrics(
        Long views,
        Long impressions,
        Long reach,
        Long replies,
        Long tapsForward,
        Long tapsBack,
        Long exits,
        Long linkClicks
    ) {}

    record IgDailyInsightRow(
        LocalDate date,
        Long views,
        Long reach,
        Long profileVisits,
        Long profileActivity
    ) {}

    record IgTokenRefreshResult(String accessToken, Long expiresInSeconds) {}

    record IgConnectedPage(String pageId, String pageName, String igUserId, String igUsername) {}

    IgProfile fetchProfile(String igUserId, String accessToken);

    List<IgConnectedPage> discoverConnectedAccounts(String accessToken);

    List<IgMediaItem> fetchAllMediaPaginated(String igUserId, String accessToken);

    IgMediaMetrics fetchMediaInsights(String mediaId, String mediaType, String productType, String accessToken);

    List<IgStoryItem> fetchActiveStories(String igUserId, String accessToken);

    IgStoryMetrics fetchStoryInsights(String storyId, String accessToken);

    List<IgDailyInsightRow> fetchAccountDailyInsights(String igUserId, String accessToken, int days);

    IgTokenRefreshResult refreshLongLivedToken(String accessToken, String appId, String appSecret);

    IgTokenRefreshResult exchangeOAuthCode(String code, String redirectUri, String appId, String appSecret);

    class InstagramApiException extends RuntimeException {
        private final boolean rateLimited;
        private final boolean tokenExpired;
        private final int statusCode;

        public InstagramApiException(String message, int statusCode, boolean rateLimited, boolean tokenExpired) {
            super(message);
            this.statusCode = statusCode;
            this.rateLimited = rateLimited;
            this.tokenExpired = tokenExpired;
        }

        public boolean isRateLimited() { return rateLimited; }
        public boolean isTokenExpired() { return tokenExpired; }
        public int getStatusCode() { return statusCode; }
    }
}
