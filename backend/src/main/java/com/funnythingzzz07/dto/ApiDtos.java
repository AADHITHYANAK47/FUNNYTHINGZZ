package com.funnythingzzz07.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public final class ApiDtos {

    private ApiDtos() {}

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {}

    public record LoginResponse(
        String token,
        String email,
        String role
    ) {}

    public record EnquiryRequest(
        @NotBlank @Size(max = 160) String brandName,
        @NotBlank @Size(max = 160) String contactName,
        @NotBlank @Email @Size(max = 200) String businessEmail,
        @Size(max = 255) String websiteOrInstagram,
        @NotBlank @Size(max = 100) String collaborationType,
        @Size(max = 100) String budget,
        @NotBlank @Size(min = 10, max = 3000) String message,
        @Size(max = 120) String companyWebsiteTrap
    ) {}

    public record EnquirySubmittedResponse(
        UUID id,
        String status,
        OffsetDateTime createdAt,
        String confirmation
    ) {}

    public record EnquiryStatusUpdateRequest(
        @NotBlank @Pattern(regexp = "NEW|REVIEWED|REPLIED|ARCHIVED") String status
    ) {}

    public record ProjectUpsertRequest(
        @NotBlank @Pattern(regexp = "^[a-z0-9-]+$") @Size(max = 120) String slug,
        @NotBlank @Size(max = 180) String title,
        @NotBlank @Size(max = 2000) String description,
        @NotBlank @Size(max = 80) String category,
        @NotBlank String thumbnailUrl,
        @Size(max = 500) String instagramUrl,
        boolean published,
        boolean featured
    ) {}

    public record ReelUpsertRequest(
        @NotBlank @Size(max = 180) String title,
        @NotBlank @Size(max = 2000) String description,
        @NotBlank @Size(max = 80) String category,
        @NotBlank String thumbnailUrl,
        @Size(max = 500) String instagramUrl,
        @Min(0) Long views,
        OffsetDateTime publishedAt,
        boolean featured
    ) {}

    public record ChannelStatsUpsertRequest(
        @NotNull @Min(0) Integer followers,
        @NotNull @Min(0) Long views7d,
        @NotNull LocalDate periodStart,
        @NotNull LocalDate periodEnd
    ) {}

    public record ManualInstagramMediaImportRequest(
        @Size(max = 120) String instagramMediaId,
        @NotBlank @Size(max = 500) String permalink,
        @NotBlank String originalThumbnailUrl,
        @NotBlank @Size(max = 220) String title,
        @Size(max = 4000) String caption,
        @NotBlank @Size(max = 40) String mediaType,
        @NotBlank @Size(max = 120) String category,
        OffsetDateTime publishedAt,
        @Min(0) Long currentViews,
        @Min(0) Long reach,
        @Min(0) Long likes,
        @Min(0) Long comments,
        @Min(0) Long shares,
        @Min(0) Long saved,
        boolean isFeatured,
        boolean isPublished
    ) {}

    public record InstagramMediaUpdateRequest(
        @NotBlank @Size(max = 220) String title,
        @NotBlank @Size(max = 120) String category,
        @Size(max = 4000) String caption,
        @Min(0) Long currentViews,
        @Min(0) Long likes,
        @Min(0) Long comments,
        @Min(0) Long shares,
        @Min(0) Long saved,
        boolean isFeatured,
        boolean isPublished
    ) {}

    public record InstagramAccountProfileDto(
        String igUserId,
        String username,
        String name,
        String biography,
        String website,
        String resolvedProfilePictureUrl,
        Integer followersCount,
        Integer followsCount,
        Integer mediaCount,
        OffsetDateTime lastSyncedAt
    ) {}

    public record InstagramMediaResponse(
        UUID id,
        String instagramMediaId,
        String caption,
        String mediaType,
        String mediaProductType,
        String resolvedThumbnailUrl,
        String thumbnailStoragePath,
        String originalThumbnailUrl,
        String permalink,
        OffsetDateTime publishedAt,
        String publishedDateIst,
        String publishedTimeIst,
        Long currentViews,
        Long reach,
        Long likes,
        Long comments,
        Long shares,
        Long saved,
        Long totalInteractions,
        Long avgWatchTimeMs,
        Long totalWatchTimeMs,
        Long followerReach,
        Long nonFollowerReach,
        Double skipRate,
        String category,
        String title,
        boolean isFeatured,
        boolean isPublished,
        OffsetDateTime lastSyncedAt
    ) {}

    public record MediaSnapshotPoint(
        LocalDate date,
        Long views,
        Long reach,
        Long likes,
        Long comments,
        Long shares,
        Long saved,
        Long totalInteractions
    ) {}

    public record MediaDetailResponse(
        InstagramMediaResponse media,
        List<MediaSnapshotPoint> historicalSnapshots
    ) {}

    public record StoryInsightDto(
        UUID id,
        String instagramStoryId,
        String caption,
        String mediaType,
        String resolvedThumbnailUrl,
        String permalink,
        OffsetDateTime publishedAt,
        String publishedDateIst,
        String publishedTimeIst,
        Long views,
        Long impressions,
        Long reach,
        Long replies,
        Long shares,
        Long tapsForward,
        Long swipeForward,
        Long tapsBack,
        Long exits,
        Long linkClicks,
        boolean expired,
        OffsetDateTime lastSyncedAt
    ) {}

    public record StoryCollectionInfo(
        String slug,
        String name,
        String filterLabel,
        String description,
        long mediaCount
    ) {}

    public record FollowerGrowthPoint(
        LocalDate date,
        Integer followersCount,
        Integer dailyChange,
        Long totalSyncedMediaViews
    ) {}

    public record DailyViewPoint(
        LocalDate date,
        Long views,
        Long reach,
        Long interactions,
        Long likes,
        Long comments,
        Long shares,
        Long saves,
        Integer newFollowers
    ) {}

    public record MetricValue(
        Long value,
        String scope,
        String note
    ) {}

    public record CompleteAccountOverviewResponse(
        boolean apiConfigured,
        boolean apiAuthorized,
        boolean syncFresh,
        String preset,
        LocalDate rangeStart,
        LocalDate rangeEnd,
        OffsetDateTime lastSuccessfulSyncAt,
        InstagramAccountProfileDto profile,
        MetricValue totalAccountViews,
        MetricValue totalReelViews,
        MetricValue totalVideoViews,
        MetricValue totalPostViews,
        MetricValue totalStoryViews,
        MetricValue totalLikes,
        MetricValue totalComments,
        MetricValue totalShares,
        MetricValue totalSaves,
        MetricValue totalInteractions,
        Integer currentFollowers,
        Integer newFollowers,
        Double followerGrowthPercent,
        MetricValue profileVisits,
        MetricValue profileActivity,
        MetricValue reach,
        MetricValue accountsReached,
        long totalReelsCount,
        long totalVideosCount,
        long totalPostsCount,
        long totalStoriesCount,
        List<FollowerGrowthPoint> followerTimeline,
        List<DailyViewPoint> dailyInsightsTimeline,
        String calculationNote,
        List<String> limitations
    ) {}

    public record PostingTimeSlotStats(
        String slotLabel,
        int startHourIst,
        int endHourIst,
        long postCount,
        Double avgViews,
        Double medianViews,
        Double avgLikes,
        Double avgShares,
        Double avgComments,
        Double avgInteractions,
        boolean bestSlot
    ) {}

    public record PostingTimeAnalysisResponse(
        long analyzedMediaCount,
        String timezone,
        String disclaimer,
        List<PostingTimeSlotStats> slots
    ) {}

    public record LeaderboardsResponse(
        List<InstagramMediaResponse> topReelsByViews,
        List<InstagramMediaResponse> topVideosByViews,
        List<StoryInsightDto> topStoriesByViews,
        List<InstagramMediaResponse> topPostsByInteractions,
        List<InstagramMediaResponse> topByShares,
        List<InstagramMediaResponse> topByLikes,
        List<InstagramMediaResponse> topByComments
    ) {}

    public record AnalyticsSummaryResponse(
        boolean apiConfigured,
        boolean apiAuthorized,
        boolean syncFresh,
        OffsetDateTime lastSuccessfulSyncAt,
        String lastSyncStatus,
        Integer currentFollowers,
        Long combinedSyncedMediaViews,
        Long last7DaysViews,
        Long last30DaysViews,
        long totalReelCount,
        long totalPublishedMediaCount,
        Integer newFollowers,
        Long totalLikes,
        Long totalComments,
        Long totalShares,
        InstagramMediaResponse bestPerformingReel,
        List<FollowerGrowthPoint> dailyFollowerGrowth,
        List<DailyViewPoint> dailyViewsSeries,
        Map<String, Long> categoryCounts,
        Integer manualHistoricalFollowers,
        Long manualHistoricalViews7d,
        LocalDate manualPeriodStart,
        LocalDate manualPeriodEnd
    ) {}

    public record SyncStatusResponse(
        boolean apiConfigured,
        boolean apiAuthorized,
        boolean supabaseStorageConfigured,
        String connectedUsername,
        String connectedPageName,
        String lastSyncStatus,
        OffsetDateTime lastSuccessfulSyncAt,
        String lastErrorMessage,
        boolean tokenExpiryWarning,
        OffsetDateTime tokenExpiresAt,
        List<SyncLogItem> recentLogs
    ) {}

    public record SyncLogItem(
        UUID id,
        String syncType,
        String status,
        String errorMessage,
        int itemsSynced,
        OffsetDateTime startedAt,
        OffsetDateTime completedAt
    ) {}

    public record InstagramDiscoverRequest(
        @NotBlank String accessToken
    ) {}

    public record InstagramConnectedPageDto(
        String pageId,
        String pageName,
        String igUserId,
        String igUsername
    ) {}

    public record InstagramConnectRequest(
        @NotBlank String accessToken,
        @Size(max = 120) String igUserId,
        @Size(max = 120) String pageId,
        @Size(max = 200) String pageName,
        @Size(max = 120) String metaAppId,
        @Size(max = 255) String metaAppSecret
    ) {}

    public record OAuthExchangeRequest(
        @NotBlank String code,
        @NotBlank String redirectUri
    ) {}

    public record SnapshotImportResponse(
        int mediaImported,
        int storiesImported,
        int dailyRowsImported,
        String message
    ) {}
}
