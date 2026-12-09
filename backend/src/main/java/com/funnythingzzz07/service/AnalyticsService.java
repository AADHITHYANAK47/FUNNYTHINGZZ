package com.funnythingzzz07.service;

import com.funnythingzzz07.dto.ApiDtos.*;
import com.funnythingzzz07.entity.*;
import com.funnythingzzz07.repository.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.function.Function;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AnalyticsService {

    private static final ZoneId IST = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter DATE_IST_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd", Locale.US);
    private static final DateTimeFormatter TIME_IST_FMT = DateTimeFormatter.ofPattern("hh:mm a 'IST'", Locale.US);

    private final InstagramAccountRepository accountRepo;
    private final InstagramMediaRepository mediaRepo;
    private final ReelInsightsSnapshotRepository reelSnapRepo;
    private final VideoInsightsSnapshotRepository videoSnapRepo;
    private final PostInsightsSnapshotRepository postSnapRepo;
    private final StoryInsightRepository storyRepo;
    private final DailyMetricSnapshotRepository dailyMetricRepo;
    private final FollowerSnapshotRepository followerSnapRepo;
    private final ChannelStatsRepository statsRepo;
    private final InstagramDailyInsightRepository dailyInsightRepo;
    private final InstagramSyncService syncService;
    private final SupabaseStorageService storageService;

    public AnalyticsService(
        InstagramAccountRepository accountRepo,
        InstagramMediaRepository mediaRepo,
        ReelInsightsSnapshotRepository reelSnapRepo,
        VideoInsightsSnapshotRepository videoSnapRepo,
        PostInsightsSnapshotRepository postSnapRepo,
        StoryInsightRepository storyRepo,
        DailyMetricSnapshotRepository dailyMetricRepo,
        FollowerSnapshotRepository followerSnapRepo,
        ChannelStatsRepository statsRepo,
        InstagramDailyInsightRepository dailyInsightRepo,
        InstagramSyncService syncService,
        SupabaseStorageService storageService
    ) {
        this.accountRepo = accountRepo;
        this.mediaRepo = mediaRepo;
        this.reelSnapRepo = reelSnapRepo;
        this.videoSnapRepo = videoSnapRepo;
        this.postSnapRepo = postSnapRepo;
        this.storyRepo = storyRepo;
        this.dailyMetricRepo = dailyMetricRepo;
        this.followerSnapRepo = followerSnapRepo;
        this.statsRepo = statsRepo;
        this.dailyInsightRepo = dailyInsightRepo;
        this.syncService = syncService;
        this.storageService = storageService;
    }

    public List<InstagramMediaResponse> listPublishedMedia(String categoryFilter, Boolean featuredOnly) {
        return mediaRepo.findByIsPublishedTrueOrderByPublishedAtDescCreatedAtDesc().stream()
            .filter(m -> featuredOnly == null || !featuredOnly || m.isFeatured())
            .filter(m -> matchesCategory(m.getCategory(), categoryFilter))
            .map(this::toResponse)
            .toList();
    }

    public List<InstagramMediaResponse> queryMediaAnalytics(
        String type,
        String sort,
        String q,
        LocalDate from,
        LocalDate to,
        String category
    ) {
        String normalizedType = type != null ? type.trim().toUpperCase() : "ALL";
        String query = q != null ? q.trim().toLowerCase(Locale.ROOT) : "";

        Comparator<InstagramMedia> comparator = switch (sort != null ? sort : "newest") {
            case "views_desc" -> Comparator.comparing(InstagramMedia::getCurrentViews, Comparator.nullsLast(Comparator.reverseOrder()));
            case "views_asc" -> Comparator.comparing(InstagramMedia::getCurrentViews, Comparator.nullsLast(Comparator.naturalOrder()));
            case "likes_desc" -> Comparator.comparing(InstagramMedia::getLikes, Comparator.nullsLast(Comparator.reverseOrder()));
            case "shares_desc" -> Comparator.comparing(InstagramMedia::getShares, Comparator.nullsLast(Comparator.reverseOrder()));
            case "comments_desc" -> Comparator.comparing(InstagramMedia::getComments, Comparator.nullsLast(Comparator.reverseOrder()));
            case "oldest" -> Comparator.comparing(InstagramMedia::getPublishedAt, Comparator.nullsLast(Comparator.naturalOrder()));
            default -> Comparator.comparing(InstagramMedia::getPublishedAt, Comparator.nullsLast(Comparator.reverseOrder()));
        };

        return mediaRepo.findByIsPublishedTrueOrderByPublishedAtDescCreatedAtDesc().stream()
            .filter(m -> matchesMediaTypeFilter(m, normalizedType))
            .filter(m -> matchesCategory(m.getCategory(), category))
            .filter(m -> matchesDateRange(m.getPublishedAt(), from, to))
            .filter(m -> query.isEmpty()
                || (m.getCaption() != null && m.getCaption().toLowerCase(Locale.ROOT).contains(query))
                || (m.getTitle() != null && m.getTitle().toLowerCase(Locale.ROOT).contains(query))
                || (m.getPublishedAt() != null && formatIstDate(m.getPublishedAt()).contains(query)))
            .sorted(comparator)
            .map(this::toResponse)
            .toList();
    }

    public MediaDetailResponse getMediaDetail(UUID id) {
        InstagramMedia media = mediaRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Media record not found"));
        String igId = media.getInstagramMediaId();

        List<MediaSnapshotPoint> snapshots = new ArrayList<>();
        if (isReel(media)) {
            reelSnapRepo.findByInstagramMediaIdOrderBySnapshotDateAsc(igId).forEach(s -> snapshots.add(
                new MediaSnapshotPoint(s.getSnapshotDate(), s.getViews(), s.getReach(), s.getLikes(), s.getComments(), s.getShares(), s.getSaved(), s.getTotalInteractions())
            ));
        } else if (isVideoOnly(media)) {
            videoSnapRepo.findByInstagramMediaIdOrderBySnapshotDateAsc(igId).forEach(s -> snapshots.add(
                new MediaSnapshotPoint(s.getSnapshotDate(), s.getViews(), s.getReach(), s.getLikes(), s.getComments(), s.getShares(), s.getSaved(), s.getTotalInteractions())
            ));
        } else {
            postSnapRepo.findByInstagramMediaIdOrderBySnapshotDateAsc(igId).forEach(s -> snapshots.add(
                new MediaSnapshotPoint(s.getSnapshotDate(), s.getViews(), s.getReach(), s.getLikes(), s.getComments(), s.getShares(), s.getSaved(), s.getTotalInteractions())
            ));
        }
        return new MediaDetailResponse(toResponse(media), snapshots);
    }

    public List<StoryInsightDto> listStories() {
        return storyRepo.findAllByOrderByPublishedAtDescCreatedAtDesc().stream()
            .map(s -> new StoryInsightDto(
                s.getId(),
                s.getInstagramStoryId(),
                s.getCaption(),
                s.getMediaType(),
                storageService.resolvePublicUrl(s.getThumbnailStoragePath(), s.getOriginalThumbnailUrl()),
                s.getPermalink(),
                s.getPublishedAt(),
                formatIstDate(s.getPublishedAt()),
                formatIstTime(s.getPublishedAt()),
                s.getViews(),
                s.getImpressions(),
                s.getReach(),
                s.getReplies(),
                s.getShares(),
                s.getTapsForward(),
                s.getSwipeForward(),
                s.getTapsBack(),
                s.getExits(),
                s.getLinkClicks(),
                s.isExpired(),
                s.getLastSyncedAt()
            ))
            .toList();
    }

    public CompleteAccountOverviewResponse getCompleteOverview(String preset, LocalDate customFrom, LocalDate customTo) {
        LocalDate todayIst = LocalDate.now(IST);
        String activePreset = (preset != null && !preset.isBlank()) ? preset.trim().toLowerCase(Locale.ROOT) : "30d";
        LocalDate rangeStart;
        LocalDate rangeEnd = todayIst;
        switch (activePreset) {
            case "today" -> rangeStart = todayIst;
            case "yesterday" -> {
                rangeStart = todayIst.minusDays(1);
                rangeEnd = todayIst.minusDays(1);
            }
            case "7d" -> rangeStart = todayIst.minusDays(6);
            case "90d" -> rangeStart = todayIst.minusDays(89);
            case "all" -> {
                rangeStart = null;
                rangeEnd = null;
            }
            case "custom" -> {
                rangeStart = customFrom;
                rangeEnd = customTo != null ? customTo : todayIst;
            }
            default -> {
                activePreset = "30d";
                rangeStart = todayIst.minusDays(29);
            }
        }

        SyncStatusResponse syncStatus = syncService.getSyncStatus();
        boolean apiAuthorized = syncStatus.apiAuthorized();
        OffsetDateTime lastSuccess = syncStatus.lastSuccessfulSyncAt();
        boolean syncFresh = false; // One-time snapshot mode (no live polling)

        InstagramAccount account = accountRepo.findTopByOrderByUpdatedAtDesc().orElse(null);
        InstagramAccountProfileDto profileDto = account != null
            ? new InstagramAccountProfileDto(
                account.getIgUserId(),
                account.getUsername(),
                account.getName(),
                account.getBiography(),
                account.getWebsite(),
                storageService.resolvePublicUrl(account.getProfilePictureStoragePath(), account.getProfilePictureUrl()),
                account.getFollowersCount(),
                account.getFollowsCount(),
                account.getMediaCount(),
                account.getLastSyncedAt()
            )
            : null;

        final LocalDate finalStart = rangeStart;
        final LocalDate finalEnd = rangeEnd;

        List<InstagramMedia> allPublished = mediaRepo.findByIsPublishedTrueOrderByPublishedAtDescCreatedAtDesc();
        List<InstagramMedia> mediaInRange = allPublished.stream()
            .filter(m -> matchesDateRange(m.getPublishedAt(), finalStart, finalEnd))
            .toList();

        List<StoryInsight> storiesInRange = storyRepo.findAllByOrderByPublishedAtDescCreatedAtDesc().stream()
            .filter(s -> matchesDateRange(s.getPublishedAt(), finalStart, finalEnd))
            .toList();

        List<DailyMetricSnapshot> dailyMetricsInRange = dailyMetricRepo.findAllByOrderBySnapshotDateAsc().stream()
            .filter(d -> (finalStart == null || !d.getSnapshotDate().isBefore(finalStart))
                && (finalEnd == null || !d.getSnapshotDate().isAfter(finalEnd)))
            .toList();

        List<InstagramDailyInsight> dailyInsightsInRange = dailyInsightRepo.findAll().stream()
            .filter(d -> (finalStart == null || !d.getInsightDate().isBefore(finalStart))
                && (finalEnd == null || !d.getInsightDate().isAfter(finalEnd)))
            .sorted(Comparator.comparing(InstagramDailyInsight::getInsightDate))
            .toList();

        String periodScope = "all".equals(activePreset) ? "ALL_AVAILABLE_TIME" : "PERIOD";

        Long accountViewsSum = sumNullable(dailyInsightsInRange, InstagramDailyInsight::getViews);
        Long accountReachSum = sumNullable(dailyInsightsInRange, InstagramDailyInsight::getReach);
        Long profileVisitsSum = sumNullable(dailyMetricsInRange, DailyMetricSnapshot::getProfileVisits);
        Long profileActivitySum = sumNullable(dailyMetricsInRange, DailyMetricSnapshot::getProfileActivity);

        Long reelViewsSum = sumMediaBucket(mediaInRange, "REELS", InstagramMedia::getCurrentViews);
        Long videoViewsSum = sumMediaBucket(mediaInRange, "VIDEO", InstagramMedia::getCurrentViews);
        Long postViewsSum = sumMediaBucket(mediaInRange, "POST", InstagramMedia::getCurrentViews);
        Long storyViewsSum = sumNullable(storiesInRange, StoryInsight::getViews);

        Long likesSum = sumNullable(mediaInRange, InstagramMedia::getLikes);
        Long commentsSum = sumNullable(mediaInRange, InstagramMedia::getComments);
        Long sharesSum = sumNullable(mediaInRange, InstagramMedia::getShares);
        Long savesSum = sumNullable(mediaInRange, InstagramMedia::getSaved);
        Long interactionsSum = sumNullable(mediaInRange, InstagramMedia::getTotalInteractions);

        List<FollowerSnapshot> fSnaps = followerSnapRepo.findAllByOrderBySnapshotDateAsc();
        List<FollowerGrowthPoint> followerTimeline = new ArrayList<>();
        Integer prevF = null;
        for (FollowerSnapshot fs : fSnaps) {
            Integer cur = fs.getFollowersCount();
            Integer delta = (prevF != null && cur != null)
                ? Integer.valueOf(cur - prevF)
                : fs.getNewFollowers();
            followerTimeline.add(new FollowerGrowthPoint(fs.getSnapshotDate(), cur, delta, null));
            if (cur != null) prevF = cur;
        }

        Integer currentFollowers = account != null ? account.getFollowersCount()
            : (!followerTimeline.isEmpty() ? followerTimeline.get(followerTimeline.size() - 1).followersCount() : null);

        Integer newFollowers = null;
        Double growthPct = null;
        List<FollowerGrowthPoint> filteredSnaps = followerTimeline.stream()
            .filter(f -> (finalStart == null || !f.date().isBefore(finalStart))
                && (finalEnd == null || !f.date().isAfter(finalEnd)))
            .toList();
        if (filteredSnaps.size() >= 2) {
            Integer firstCount = filteredSnaps.get(0).followersCount();
            Integer lastCount = filteredSnaps.get(filteredSnaps.size() - 1).followersCount();
            if (firstCount != null && lastCount != null) {
                newFollowers = lastCount - firstCount;
                if (firstCount > 0) {
                    growthPct = Math.round(((newFollowers * 100.0) / firstCount) * 100.0) / 100.0;
                }
            } else {
                int gained = 0;
                boolean hasDelta = false;
                for (FollowerGrowthPoint pt : filteredSnaps) {
                    if (pt.dailyChange() != null) {
                        gained += pt.dailyChange();
                        hasDelta = true;
                    }
                }
                if (hasDelta) {
                    newFollowers = gained;
                }
            }
        } else if (filteredSnaps.size() == 1 && filteredSnaps.get(0).dailyChange() != null) {
            newFollowers = filteredSnaps.get(0).dailyChange();
        }

        List<DailyViewPoint> dailyViewsTimeline = dailyInsightsInRange.stream()
            .map(d -> new DailyViewPoint(
                d.getInsightDate(),
                d.getViews(),
                d.getReach(),
                d.getInteractions(),
                d.getLikes(),
                d.getComments(),
                d.getShares(),
                d.getSaves(),
                d.getNewFollowers()
            ))
            .toList();

        List<String> limitations = new ArrayList<>();
        if (account != null && account.getMediaCount() != null && allPublished.size() < account.getMediaCount()) {
            limitations.add("Only the " + allPublished.size() + " media records returned by the connected data source are included; account reports " + account.getMediaCount() + " total media items.");
        }
        limitations.add("Historical expired Story insights are not available; only currently accessible Stories preserved in this database are shown.");
        limitations.add("Null watch-time, skip-rate, thumbnail, or caption values mean the metric or asset was not returned by the connected source for that media.");

        long reelsCount = mediaInRange.stream().filter(this::isReel).count();
        long videosCount = mediaInRange.stream().filter(this::isVideoOnly).count();
        long postsCount = mediaInRange.stream().filter(m -> !isReel(m) && !isVideoOnly(m)).count();

        return new CompleteAccountOverviewResponse(
            syncStatus.apiConfigured(),
            apiAuthorized,
            syncFresh,
            activePreset,
            rangeStart,
            rangeEnd,
            lastSuccess,
            profileDto,
            metricOrUnavailable(accountViewsSum, periodScope, "Account-level daily views insight"),
            metricOrUnavailable(reelViewsSum, "SUM_OF_SYNCED_MEDIA", "Sum of synced Reel views (not unique reach)"),
            metricOrUnavailable(videoViewsSum, "SUM_OF_SYNCED_MEDIA", "Sum of synced non-Reel video views"),
            metricOrUnavailable(postViewsSum, "SUM_OF_SYNCED_MEDIA", "Sum of synced post views where supported"),
            metricOrUnavailable(storyViewsSum, "SUM_OF_STORED_STORIES", "Sum of preserved synced Story views"),
            metricOrUnavailable(likesSum, "SUM_OF_SYNCED_MEDIA", "Sum across synced media in range"),
            metricOrUnavailable(commentsSum, "SUM_OF_SYNCED_MEDIA", "Sum across synced media in range"),
            metricOrUnavailable(sharesSum, "SUM_OF_SYNCED_MEDIA", "Sum across synced media in range"),
            metricOrUnavailable(savesSum, "SUM_OF_SYNCED_MEDIA", "Sum across synced media in range"),
            metricOrUnavailable(interactionsSum, "SUM_OF_SYNCED_MEDIA", "Sum of likes + comments + shares + saves + replies where returned"),
            currentFollowers,
            newFollowers,
            growthPct,
            metricOrUnavailable(profileVisitsSum, periodScope, "Account-level profile visits insight"),
            metricOrUnavailable(profileActivitySum, periodScope, "Account-level engaged accounts activity"),
            metricOrUnavailable(accountReachSum, periodScope, "Account-level daily reach sum"),
            metricOrUnavailable(accountReachSum, periodScope, "Accounts reached (from daily reach insights)"),
            reelsCount,
            videosCount,
            postsCount,
            storiesInRange.size(),
            followerTimeline,
            dailyViewsTimeline,
            "Daily account metrics are a separate time series and must not be added to media-level totals (and never mix reach with views or sum follower counts).",
            limitations
        );
    }

    public PostingTimeAnalysisResponse getPostingTimeAnalysis(LocalDate from, LocalDate to) {
        List<InstagramMedia> items = mediaRepo.findByIsPublishedTrueOrderByPublishedAtDescCreatedAtDesc().stream()
            .filter(m -> m.getPublishedAt() != null)
            .filter(m -> matchesDateRange(m.getPublishedAt(), from, to))
            .toList();

        record SlotDef(String label, int start, int end) {}
        List<SlotDef> slotDefs = List.of(
            new SlotDef("6 AM – 9 AM", 6, 9),
            new SlotDef("9 AM – 12 PM", 9, 12),
            new SlotDef("12 PM – 3 PM", 12, 15),
            new SlotDef("3 PM – 6 PM", 15, 18),
            new SlotDef("6 PM – 9 PM", 18, 21),
            new SlotDef("9 PM – 12 AM", 21, 24),
            new SlotDef("12 AM – 6 AM", 0, 6)
        );

        Map<String, List<InstagramMedia>> grouped = new LinkedHashMap<>();
        slotDefs.forEach(s -> grouped.put(s.label(), new ArrayList<>()));

        for (InstagramMedia m : items) {
            int hourIst = m.getPublishedAt().atZoneSameInstant(IST).getHour();
            for (SlotDef def : slotDefs) {
                if (hourIst >= def.start() && hourIst < def.end()) {
                    grouped.get(def.label()).add(m);
                    break;
                }
            }
        }

        double maxAvgViews = -1.0;
        String bestLabel = null;
        for (SlotDef def : slotDefs) {
            List<InstagramMedia> bucket = grouped.get(def.label());
            Double avgV = avgNullable(bucket, InstagramMedia::getCurrentViews);
            if (avgV != null && avgV > maxAvgViews && !bucket.isEmpty()) {
                maxAvgViews = avgV;
                bestLabel = def.label();
            }
        }

        final String winner = bestLabel;
        List<PostingTimeSlotStats> slotStats = slotDefs.stream()
            .map(def -> {
                List<InstagramMedia> bucket = grouped.get(def.label());
                return new PostingTimeSlotStats(
                    def.label(),
                    def.start(),
                    def.end(),
                    bucket.size(),
                    avgNullable(bucket, InstagramMedia::getCurrentViews),
                    medianNullable(bucket, InstagramMedia::getCurrentViews),
                    avgNullable(bucket, InstagramMedia::getLikes),
                    avgNullable(bucket, InstagramMedia::getShares),
                    avgNullable(bucket, InstagramMedia::getComments),
                    avgNullable(bucket, InstagramMedia::getTotalInteractions),
                    def.label().equals(winner)
                );
            })
            .toList();

        return new PostingTimeAnalysisResponse(
            items.size(),
            "Asia/Kolkata (IST)",
            "Calculated from historical publishing timestamps of your synced Reels & videos converted to IST. These show past post performance by slot, not exact follower online hours.",
            slotStats
        );
    }

    public LeaderboardsResponse getLeaderboards() {
        List<InstagramMedia> all = mediaRepo.findByIsPublishedTrueOrderByPublishedAtDescCreatedAtDesc();
        List<InstagramMedia> reels = all.stream().filter(this::isReel).toList();
        List<InstagramMedia> videos = all.stream().filter(this::isVideoOnly).toList();
        List<InstagramMedia> posts = all.stream().filter(m -> !isReel(m) && !isVideoOnly(m)).toList();

        List<StoryInsightDto> topStories = listStories().stream()
            .filter(s -> s.views() != null)
            .sorted(Comparator.comparing(StoryInsightDto::views, Comparator.reverseOrder()))
            .limit(10)
            .toList();

        return new LeaderboardsResponse(
            topTenBy(reels, InstagramMedia::getCurrentViews),
            topTenBy(videos, InstagramMedia::getCurrentViews),
            topStories,
            topTenBy(posts, InstagramMedia::getTotalInteractions),
            topTenBy(all, InstagramMedia::getShares),
            topTenBy(all, InstagramMedia::getLikes),
            topTenBy(all, InstagramMedia::getComments)
        );
    }

    public List<InstagramMediaResponse> listAllMediaForAdmin() {
        return mediaRepo.findAllByOrderByPublishedAtDescCreatedAtDesc().stream()
            .map(this::toResponse)
            .toList();
    }

    public List<StoryCollectionInfo> listCollections() {
        List<InstagramMedia> published = mediaRepo.findByIsPublishedTrueOrderByPublishedAtDescCreatedAtDesc();
        return StoryCategorizer.COLLECTIONS.stream()
            .map(meta -> {
                long count = published.stream()
                    .filter(m -> meta.name().equalsIgnoreCase(m.getCategory()))
                    .count();
                return StoryCategorizer.toInfo(meta, count);
            })
            .toList();
    }

    public AnalyticsSummaryResponse getAnalyticsSummary() {
        List<InstagramMedia> publishedMedia = mediaRepo.findByIsPublishedTrueOrderByPublishedAtDescCreatedAtDesc();
        SyncStatusResponse syncStatus = syncService.getSyncStatus();

        boolean apiAuthorized = syncStatus.apiAuthorized();
        OffsetDateTime lastSuccess = syncStatus.lastSuccessfulSyncAt();
        boolean syncFresh = false; // One-time snapshot mode

        ChannelStats latestApiStats = statsRepo.findTopBySourceOrderByRecordedAtDesc("INSTAGRAM_API").orElse(null);
        ChannelStats latestManualStats = statsRepo.findTopBySourceOrderByRecordedAtDesc("MANUAL_HISTORICAL").orElse(null);

        Integer currentFollowers = latestApiStats != null ? latestApiStats.getFollowersCount() : null;
        Long combinedSyncedMediaViews = sumNullable(publishedMedia, InstagramMedia::getCurrentViews);
        Long totalLikes = sumNullable(publishedMedia, InstagramMedia::getLikes);
        Long totalComments = sumNullable(publishedMedia, InstagramMedia::getComments);
        Long totalShares = sumNullable(publishedMedia, InstagramMedia::getShares);

        long totalReelCount = publishedMedia.stream().filter(this::isReel).count();

        InstagramMediaResponse bestReel = publishedMedia.stream()
            .filter(m -> m.getCurrentViews() != null)
            .max(Comparator.comparingLong(InstagramMedia::getCurrentViews))
            .map(this::toResponse)
            .orElse(null);

        List<ChannelStats> apiSnapshots = statsRepo.findBySourceAndSnapshotDateIsNotNullOrderBySnapshotDateAsc("INSTAGRAM_API");
        List<FollowerGrowthPoint> growthPoints = new ArrayList<>();
        Integer previousFollowers = null;
        for (ChannelStats snap : apiSnapshots) {
            Integer current = snap.getFollowersCount();
            Integer change = (previousFollowers != null && current != null) ? (current - previousFollowers) : null;
            growthPoints.add(new FollowerGrowthPoint(
                snap.getSnapshotDate(), current, change, snap.getTotalSyncedMediaViews()
            ));
            if (current != null) previousFollowers = current;
        }

        Integer newFollowers = growthPoints.size() >= 2
            ? growthPoints.get(growthPoints.size() - 1).dailyChange()
            : null;

        LocalDate thirtyDaysAgo = LocalDate.now(ZoneOffset.UTC).minusDays(29);
        List<DailyViewPoint> dailyViews = dailyInsightRepo
            .findByInsightDateGreaterThanEqualOrderByInsightDateAsc(thirtyDaysAgo)
            .stream()
            .map(d -> new DailyViewPoint(
                d.getInsightDate(),
                d.getViews(),
                d.getReach(),
                d.getInteractions(),
                d.getLikes(),
                d.getComments(),
                d.getShares(),
                d.getSaves(),
                d.getNewFollowers()
            ))
            .toList();

        Long last7DaysViews = latestApiStats != null ? latestApiStats.getLast7DaysViews() : null;
        Long last30DaysViews = latestApiStats != null ? latestApiStats.getLast30DaysViews() : null;

        Map<String, Long> categoryCounts = new LinkedHashMap<>();
        for (StoryCategorizer.CollectionMeta meta : StoryCategorizer.COLLECTIONS) {
            long count = publishedMedia.stream().filter(m -> meta.name().equalsIgnoreCase(m.getCategory())).count();
            categoryCounts.put(meta.name(), count);
        }

        return new AnalyticsSummaryResponse(
            syncStatus.apiConfigured(),
            apiAuthorized,
            syncFresh,
            lastSuccess,
            syncStatus.lastSyncStatus(),
            currentFollowers,
            combinedSyncedMediaViews,
            last7DaysViews,
            last30DaysViews,
            totalReelCount,
            publishedMedia.size(),
            newFollowers,
            totalLikes,
            totalComments,
            totalShares,
            bestReel,
            growthPoints,
            dailyViews,
            categoryCounts,
            latestManualStats != null ? latestManualStats.getFollowersCount() : null,
            latestManualStats != null ? latestManualStats.getLast7DaysViews() : null,
            latestManualStats != null ? latestManualStats.getPeriodStart() : null,
            latestManualStats != null ? latestManualStats.getPeriodEnd() : null
        );
    }

    public InstagramMediaResponse toResponse(InstagramMedia media) {
        String resolvedThumb = storageService.resolvePublicUrl(
            media.getThumbnailStoragePath(),
            media.getOriginalThumbnailUrl()
        );
        return new InstagramMediaResponse(
            media.getId(),
            media.getInstagramMediaId(),
            media.getCaption(),
            media.getMediaType(),
            media.getMediaProductType(),
            resolvedThumb,
            media.getThumbnailStoragePath(),
            media.getOriginalThumbnailUrl(),
            media.getPermalink(),
            media.getPublishedAt(),
            formatIstDate(media.getPublishedAt()),
            formatIstTime(media.getPublishedAt()),
            media.getCurrentViews(),
            media.getReach(),
            media.getLikes(),
            media.getComments(),
            media.getShares(),
            media.getSaved(),
            media.getTotalInteractions(),
            media.getAvgWatchTimeMs(),
            media.getTotalWatchTimeMs(),
            media.getFollowerReach(),
            media.getNonFollowerReach(),
            media.getSkipRate(),
            media.getCategory(),
            media.getTitle(),
            media.isFeatured(),
            media.isPublished(),
            media.getLastSyncedAt()
        );
    }

    private List<InstagramMediaResponse> topTenBy(List<InstagramMedia> items, Function<InstagramMedia, Long> getter) {
        return items.stream()
            .filter(m -> getter.apply(m) != null)
            .sorted(Comparator.comparing(getter, Comparator.reverseOrder()))
            .limit(10)
            .map(this::toResponse)
            .toList();
    }

    private MetricValue metricOrUnavailable(Long value, String activeScope, String note) {
        if (value == null) {
            return new MetricValue(null, "UNAVAILABLE", note);
        }
        return new MetricValue(value, activeScope, note);
    }

    private boolean isReel(InstagramMedia m) {
        return "REELS".equalsIgnoreCase(m.getMediaProductType()) || "REELS".equalsIgnoreCase(m.getMediaType());
    }

    private boolean isVideoOnly(InstagramMedia m) {
        return !isReel(m) && "VIDEO".equalsIgnoreCase(m.getMediaType());
    }

    private boolean matchesMediaTypeFilter(InstagramMedia m, String type) {
        return switch (type) {
            case "REELS" -> isReel(m);
            case "VIDEO" -> isVideoOnly(m);
            case "POST" -> !isReel(m) && !isVideoOnly(m);
            default -> true;
        };
    }

    private boolean matchesDateRange(OffsetDateTime ts, LocalDate from, LocalDate to) {
        if (from == null && to == null) return true;
        if (ts == null) return false;
        LocalDate d = ts.atZoneSameInstant(IST).toLocalDate();
        if (from != null && d.isBefore(from)) return false;
        if (to != null && d.isAfter(to)) return false;
        return true;
    }

    private Long sumMediaBucket(List<InstagramMedia> items, String bucket, Function<InstagramMedia, Long> getter) {
        List<InstagramMedia> filtered = items.stream().filter(m -> matchesMediaTypeFilter(m, bucket)).toList();
        return sumNullable(filtered, getter);
    }

    private <T> Long sumNullable(List<T> items, Function<T, Long> getter) {
        boolean any = items.stream().map(getter).anyMatch(Objects::nonNull);
        if (!any) return null;
        return items.stream().map(getter).filter(Objects::nonNull).mapToLong(Long::longValue).sum();
    }

    private Double avgNullable(List<InstagramMedia> items, Function<InstagramMedia, Long> getter) {
        List<Long> vals = items.stream().map(getter).filter(Objects::nonNull).toList();
        if (vals.isEmpty()) return null;
        double avg = vals.stream().mapToLong(Long::longValue).average().orElse(0.0);
        return Math.round(avg * 100.0) / 100.0;
    }

    private Double medianNullable(List<InstagramMedia> items, Function<InstagramMedia, Long> getter) {
        List<Long> vals = items.stream().map(getter).filter(Objects::nonNull).sorted().toList();
        if (vals.isEmpty()) return null;
        int n = vals.size();
        if (n % 2 == 1) return vals.get(n / 2).doubleValue();
        return (vals.get(n / 2 - 1) + vals.get(n / 2)) / 2.0;
    }

    private String formatIstDate(OffsetDateTime ts) {
        return ts == null ? null : ts.atZoneSameInstant(IST).format(DATE_IST_FMT);
    }

    private String formatIstTime(OffsetDateTime ts) {
        return ts == null ? null : ts.atZoneSameInstant(IST).format(TIME_IST_FMT);
    }

    private boolean matchesCategory(String actualCategory, String filter) {
        if (filter == null || filter.isBlank() || "All".equalsIgnoreCase(filter.trim()) || "All Stories".equalsIgnoreCase(filter.trim())) {
            return true;
        }
        String f = filter.trim();
        if (actualCategory != null && actualCategory.equalsIgnoreCase(f)) return true;
        return StoryCategorizer.COLLECTIONS.stream()
            .filter(meta -> meta.slug().equalsIgnoreCase(f) || meta.filterLabel().equalsIgnoreCase(f))
            .anyMatch(meta -> meta.name().equalsIgnoreCase(actualCategory));
    }
}
