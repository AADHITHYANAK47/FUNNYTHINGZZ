package com.funnythingzzz07.service;

import com.funnythingzzz07.dto.ApiDtos.InstagramConnectRequest;
import com.funnythingzzz07.dto.ApiDtos.InstagramConnectedPageDto;
import com.funnythingzzz07.dto.ApiDtos.SyncLogItem;
import com.funnythingzzz07.dto.ApiDtos.SyncStatusResponse;
import com.funnythingzzz07.entity.*;
import com.funnythingzzz07.repository.*;
import com.funnythingzzz07.service.InstagramGraphClient.*;
import jakarta.annotation.PostConstruct;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class InstagramSyncService {

    private static final Logger log = LoggerFactory.getLogger(InstagramSyncService.class);

    private final InstagramGraphClient graphClient;
    private final SupabaseStorageService storageService;
    private final InstagramAccountRepository accountRepo;
    private final InstagramMediaRepository mediaRepo;
    private final ReelInsightsSnapshotRepository reelSnapRepo;
    private final VideoInsightsSnapshotRepository videoSnapRepo;
    private final PostInsightsSnapshotRepository postSnapRepo;
    private final StoryInsightRepository storyRepo;
    private final InstagramDailyInsightRepository dailyInsightRepo;
    private final DailyMetricSnapshotRepository dailyMetricRepo;
    private final FollowerSnapshotRepository followerSnapRepo;
    private final ChannelStatsRepository statsRepo;
    private final SyncLogRepository syncLogRepo;
    private final InstagramConnectionRepository connectionRepo;

    private volatile String activeIgUserId;
    private volatile String activeAccessToken;
    private volatile String activeMetaAppId;
    private volatile String activeMetaAppSecret;
    private volatile String connectedUsername;
    private volatile String connectedPageName;
    private volatile OffsetDateTime tokenExpiresAt;
    private final AtomicBoolean tokenInvalidFlag = new AtomicBoolean(false);

    public InstagramSyncService(
        InstagramGraphClient graphClient,
        SupabaseStorageService storageService,
        InstagramAccountRepository accountRepo,
        InstagramMediaRepository mediaRepo,
        ReelInsightsSnapshotRepository reelSnapRepo,
        VideoInsightsSnapshotRepository videoSnapRepo,
        PostInsightsSnapshotRepository postSnapRepo,
        StoryInsightRepository storyRepo,
        InstagramDailyInsightRepository dailyInsightRepo,
        DailyMetricSnapshotRepository dailyMetricRepo,
        FollowerSnapshotRepository followerSnapRepo,
        ChannelStatsRepository statsRepo,
        SyncLogRepository syncLogRepo,
        InstagramConnectionRepository connectionRepo,
        @Value("${app.instagram.access-token:}") String accessToken,
        @Value("${app.instagram.ig-user-id:}") String igUserId,
        @Value("${app.instagram.token-expires-at:}") String tokenExpiresAtStr,
        @Value("${app.instagram.meta-app-id:}") String metaAppId,
        @Value("${app.instagram.meta-app-secret:}") String metaAppSecret
    ) {
        this.graphClient = graphClient;
        this.storageService = storageService;
        this.accountRepo = accountRepo;
        this.mediaRepo = mediaRepo;
        this.reelSnapRepo = reelSnapRepo;
        this.videoSnapRepo = videoSnapRepo;
        this.postSnapRepo = postSnapRepo;
        this.storyRepo = storyRepo;
        this.dailyInsightRepo = dailyInsightRepo;
        this.dailyMetricRepo = dailyMetricRepo;
        this.followerSnapRepo = followerSnapRepo;
        this.statsRepo = statsRepo;
        this.syncLogRepo = syncLogRepo;
        this.connectionRepo = connectionRepo;
        this.activeAccessToken = accessToken != null ? accessToken.trim() : "";
        this.activeIgUserId = igUserId != null ? igUserId.trim() : "";
        this.activeMetaAppId = metaAppId != null ? metaAppId.trim() : "";
        this.activeMetaAppSecret = metaAppSecret != null ? metaAppSecret.trim() : "";
        this.tokenExpiresAt = parseExpiry(tokenExpiresAtStr);
    }

    @PostConstruct
    void loadStoredConnectionIfUnset() {
        if (!activeAccessToken.isBlank() && !activeIgUserId.isBlank()) {
            return;
        }
        connectionRepo.findTopByOrderByUpdatedAtDesc().ifPresent(conn -> {
            this.activeAccessToken = conn.getAccessToken();
            this.activeIgUserId = conn.getIgUserId();
            this.connectedUsername = conn.getIgUsername();
            this.connectedPageName = conn.getPageName();
            if (conn.getMetaAppId() != null) this.activeMetaAppId = conn.getMetaAppId();
            if (conn.getMetaAppSecret() != null) this.activeMetaAppSecret = conn.getMetaAppSecret();
            this.tokenExpiresAt = conn.getTokenExpiresAt();
        });
    }

    public boolean isConfigured() {
        return !activeAccessToken.isBlank() && !activeIgUserId.isBlank();
    }

    public boolean isAuthorized() {
        return syncLogRepo.findTopByStatusOrderByCompletedAtDesc("SUCCESS").isPresent()
            && !tokenInvalidFlag.get();
    }

    public String buildOAuthUrl(String redirectUri, String state) {
        if (activeMetaAppId.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "META_APP_ID is not configured on the backend server."
            );
        }
        String scopes = "instagram_basic,instagram_manage_insights,pages_show_list,pages_read_engagement";
        return String.format(
            "https://www.facebook.com/v21.0/dialog/oauth?client_id=%s&redirect_uri=%s&scope=%s&response_type=code&state=%s",
            urlEnc(activeMetaAppId), urlEnc(redirectUri), urlEnc(scopes), urlEnc(state)
        );
    }

    @Transactional
    public SyncStatusResponse completeOAuthExchange(String code, String redirectUri) {
        if (activeMetaAppId.isBlank() || activeMetaAppSecret.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "META_APP_ID and META_APP_SECRET must be configured on the server for OAuth."
            );
        }
        IgTokenRefreshResult shortTok = graphClient.exchangeOAuthCode(code, redirectUri, activeMetaAppId, activeMetaAppSecret);
        if (shortTok == null || shortTok.accessToken() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Failed to exchange Meta OAuth code.");
        }
        return connectAndSync(new InstagramConnectRequest(
            shortTok.accessToken(), null, null, null, activeMetaAppId, activeMetaAppSecret
        ));
    }

    public List<InstagramConnectedPageDto> discoverConnectedPages(String accessToken) {
        try {
            return graphClient.discoverConnectedAccounts(accessToken.trim()).stream()
                .map(p -> new InstagramConnectedPageDto(p.pageId(), p.pageName(), p.igUserId(), p.igUsername()))
                .toList();
        } catch (InstagramApiException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
        }
    }

    @Transactional
    public SyncStatusResponse connectAndSync(InstagramConnectRequest req) {
        String token = req.accessToken().trim();
        String appId = req.metaAppId() != null ? req.metaAppId().trim() : activeMetaAppId;
        String appSecret = req.metaAppSecret() != null ? req.metaAppSecret().trim() : activeMetaAppSecret;
        OffsetDateTime expiry = null;

        if (!appId.isBlank() && !appSecret.isBlank()) {
            try {
                var exchanged = graphClient.refreshLongLivedToken(token, appId, appSecret);
                if (exchanged != null && exchanged.accessToken() != null && !exchanged.accessToken().isBlank()) {
                    token = exchanged.accessToken();
                    if (exchanged.expiresInSeconds() != null) {
                        expiry = OffsetDateTime.now(ZoneOffset.UTC).plusSeconds(exchanged.expiresInSeconds());
                    }
                }
            } catch (InstagramApiException ex) {
                log.warn("Could not exchange token for long-lived token, continuing with supplied token: {}", ex.getMessage());
            }
        }

        String chosenIgId = req.igUserId() != null ? req.igUserId().trim() : "";
        String chosenPageId = req.pageId() != null ? req.pageId().trim() : null;
        String chosenPageName = req.pageName() != null ? req.pageName().trim() : null;
        String chosenUsername = null;

        if (chosenIgId.isBlank()) {
            List<IgConnectedPage> pages;
            try {
                pages = graphClient.discoverConnectedAccounts(token);
            } catch (InstagramApiException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
            }
            if (pages.isEmpty()) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No Facebook Page linked to an Instagram Professional Account was found. Connect @funny_thingzzz_07 to a Facebook Page and grant pages_show_list + instagram_basic."
                );
            }
            IgConnectedPage match = pages.stream()
                .filter(p -> "funny_thingzzz_07".equalsIgnoreCase(p.igUsername()))
                .findFirst()
                .orElse(pages.get(0));
            chosenIgId = match.igUserId();
            chosenPageId = match.pageId();
            chosenPageName = match.pageName();
            chosenUsername = match.igUsername();
        }

        InstagramConnection conn = connectionRepo.findTopByOrderByUpdatedAtDesc()
            .orElseGet(InstagramConnection::new);
        conn.setIgUserId(chosenIgId);
        conn.setIgUsername(chosenUsername);
        conn.setPageId(chosenPageId);
        conn.setPageName(chosenPageName);
        conn.setAccessToken(token);
        conn.setMetaAppId(appId.isBlank() ? null : appId);
        conn.setMetaAppSecret(appSecret.isBlank() ? null : appSecret);
        conn.setTokenExpiresAt(expiry);
        connectionRepo.save(conn);

        this.activeAccessToken = token;
        this.activeIgUserId = chosenIgId;
        this.activeMetaAppId = appId;
        this.activeMetaAppSecret = appSecret;
        this.connectedUsername = chosenUsername;
        this.connectedPageName = chosenPageName;
        this.tokenExpiresAt = expiry;
        this.tokenInvalidFlag.set(false);

        return syncNow("INITIAL_CONNECT");
    }

    @Transactional
    public SyncStatusResponse syncNow(String syncType) {
        SyncLog entry = new SyncLog();
        entry.setSyncType(syncType);
        entry.setStartedAt(OffsetDateTime.now(ZoneOffset.UTC));

        if (!isConfigured()) {
            entry.setStatus("NOT_CONFIGURED");
            entry.setErrorMessage("Connect your Instagram account in Admin or configure INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_IG_USER_ID.");
            entry.setCompletedAt(OffsetDateTime.now(ZoneOffset.UTC));
            syncLogRepo.save(entry);
            return getSyncStatus();
        }

        try {
            maybeRefreshLongLivedToken();

            IgProfile profile = graphClient.fetchProfile(activeIgUserId, activeAccessToken);
            upsertInstagramAccount(profile);

            List<IgMediaItem> items = graphClient.fetchAllMediaPaginated(activeIgUserId, activeAccessToken);
            LocalDate today = LocalDate.now(ZoneOffset.UTC);

            int syncedCount = 0;
            for (IgMediaItem item : items) {
                IgMediaMetrics metrics = graphClient.fetchMediaInsights(
                    item.id(), item.mediaType(), item.mediaProductType(), activeAccessToken
                );
                InstagramMedia saved = upsertMediaItem(item, metrics);
                if (saved != null) {
                    recordMediaInsightSnapshot(saved, today);
                }
                syncedCount++;
            }

            List<IgStoryItem> activeStories = graphClient.fetchActiveStories(activeIgUserId, activeAccessToken);
            Set<String> activeStoryIds = new HashSet<>();
            for (IgStoryItem story : activeStories) {
                activeStoryIds.add(story.id());
                IgStoryMetrics sm = graphClient.fetchStoryInsights(story.id(), activeAccessToken);
                upsertStoryInsight(story, sm);
            }
            markExpiredStories(activeStoryIds);

            List<IgDailyInsightRow> dailyRows = graphClient.fetchAccountDailyInsights(activeIgUserId, activeAccessToken, 30);
            for (IgDailyInsightRow row : dailyRows) {
                upsertDailyInsight(row);
            }

            upsertDailySnapshots(profile, dailyRows, today);

            tokenInvalidFlag.set(false);
            entry.setStatus("SUCCESS");
            entry.setItemsSynced(syncedCount);
            entry.setCompletedAt(OffsetDateTime.now(ZoneOffset.UTC));
            syncLogRepo.save(entry);
        } catch (InstagramApiException ex) {
            log.warn("Instagram sync ({}) failed: {}", syncType, ex.getMessage());
            if (ex.isTokenExpired()) {
                tokenInvalidFlag.set(true);
            }
            entry.setStatus("FAILED");
            entry.setErrorMessage(ex.getMessage());
            entry.setCompletedAt(OffsetDateTime.now(ZoneOffset.UTC));
            syncLogRepo.save(entry);
        } catch (Exception ex) {
            log.error("Unexpected error during Instagram sync ({}): {}", syncType, ex.getMessage(), ex);
            entry.setStatus("FAILED");
            entry.setErrorMessage(ex.getMessage());
            entry.setCompletedAt(OffsetDateTime.now(ZoneOffset.UTC));
            syncLogRepo.save(entry);
        }

        return getSyncStatus();
    }

    @Transactional
    public void recordDailySnapshotOnly() {
        if (!isConfigured()) {
            return;
        }
        syncNow("DAILY_SNAPSHOT");
    }

    public SyncStatusResponse getSyncStatus() {
        var latest = syncLogRepo.findTopByOrderByStartedAtDesc().orElse(null);
        var lastSuccess = syncLogRepo.findTopByStatusOrderByCompletedAtDesc("SUCCESS").orElse(null);

        boolean expirySoon = tokenInvalidFlag.get()
            || (tokenExpiresAt != null && tokenExpiresAt.isBefore(OffsetDateTime.now(ZoneOffset.UTC).plusDays(10)));

        List<SyncLogItem> recent = syncLogRepo.findTop20ByOrderByStartedAtDesc().stream()
            .map(l -> new SyncLogItem(
                l.getId(),
                l.getSyncType(),
                l.getStatus(),
                l.getErrorMessage(),
                l.getItemsSynced(),
                l.getStartedAt(),
                l.getCompletedAt()
            ))
            .toList();

        String resolvedUsername = connectedUsername;
        String resolvedPageName = connectedPageName;
        if (resolvedUsername == null || resolvedPageName == null) {
            var acct = accountRepo.findTopByOrderByUpdatedAtDesc().orElse(null);
            if (acct != null) {
                if (resolvedUsername == null) resolvedUsername = acct.getUsername();
                if (resolvedPageName == null) resolvedPageName = acct.getName();
            }
        }

        return new SyncStatusResponse(
            isConfigured(),
            lastSuccess != null && !tokenInvalidFlag.get(),
            storageService.isConfigured(),
            resolvedUsername,
            resolvedPageName,
            latest != null ? latest.getStatus() : (isConfigured() ? "PENDING_FIRST_SYNC" : "NOT_CONFIGURED"),
            lastSuccess != null ? lastSuccess.getCompletedAt() : null,
            latest != null && !"SUCCESS".equals(latest.getStatus()) ? latest.getErrorMessage() : null,
            expirySoon,
            tokenExpiresAt,
            recent
        );
    }

    private void upsertInstagramAccount(IgProfile profile) {
        if (profile.username() != null && !profile.username().isBlank()) {
            this.connectedUsername = profile.username();
            connectionRepo.findTopByOrderByUpdatedAtDesc().ifPresent(conn -> {
                conn.setIgUsername(profile.username());
                connectionRepo.save(conn);
            });
        }

        InstagramAccount account = accountRepo.findByIgUserId(profile.id())
            .orElseGet(InstagramAccount::new);
        account.setIgUserId(profile.id());
        account.setUsername(profile.username() != null ? profile.username() : "funny_thingzzz_07");
        account.setName(profile.name() != null ? profile.name() : "Funnythingzzz07");
        account.setBiography(profile.biography());
        account.setProfilePictureUrl(profile.profilePictureUrl());
        if (profile.profilePictureUrl() != null && !profile.profilePictureUrl().isBlank()) {
            String cachedAvatar = storageService.cacheThumbnail("profile_" + profile.id(), profile.profilePictureUrl());
            if (cachedAvatar != null) {
                account.setProfilePictureStoragePath(cachedAvatar);
            }
        }
        account.setFollowersCount(profile.followersCount());
        account.setFollowsCount(profile.followsCount());
        account.setMediaCount(profile.mediaCount());
        account.setLastSyncedAt(OffsetDateTime.now(ZoneOffset.UTC));
        accountRepo.save(account);
    }

    private InstagramMedia upsertMediaItem(IgMediaItem item, IgMediaMetrics metrics) {
        String sourceThumb = (item.thumbnailUrl() != null && !item.thumbnailUrl().isBlank())
            ? item.thumbnailUrl()
            : item.mediaUrl();
        if (sourceThumb == null || sourceThumb.isBlank()) {
            return null;
        }

        InstagramMedia media = mediaRepo.findByInstagramMediaId(item.id()).orElse(null);
        boolean isNew = (media == null);
        if (isNew) {
            media = new InstagramMedia();
            media.setInstagramMediaId(item.id());
            media.setTitle(StoryCategorizer.extractTitle(item.caption(), item.id()));
            media.setCategory(StoryCategorizer.categorizeFromCaption(item.caption()));
            media.setPublished(!StoryCategorizer.isLikelySponsoredOrUnrelated(item.caption()));
            media.setFeatured(false);
        }

        media.setCaption(item.caption());
        media.setMediaType(item.mediaType() != null ? item.mediaType() : "VIDEO");
        media.setMediaProductType(item.mediaProductType());
        media.setOriginalThumbnailUrl(sourceThumb);
        media.setPermalink(item.permalink());
        media.setPublishedAt(item.publishedAt());

        if (metrics.views() != null) media.setCurrentViews(metrics.views());
        if (metrics.reach() != null) media.setReach(metrics.reach());
        if (item.likeCount() != null) media.setLikes(item.likeCount());
        if (item.commentsCount() != null) media.setComments(item.commentsCount());
        if (metrics.shares() != null) media.setShares(metrics.shares());
        if (metrics.saved() != null) media.setSaved(metrics.saved());
        if (metrics.totalInteractions() != null) {
            media.setTotalInteractions(metrics.totalInteractions());
        } else {
            long sumInter = (media.getLikes() != null ? media.getLikes() : 0L)
                + (media.getComments() != null ? media.getComments() : 0L)
                + (media.getShares() != null ? media.getShares() : 0L)
                + (media.getSaved() != null ? media.getSaved() : 0L);
            if (media.getLikes() != null || media.getComments() != null || media.getShares() != null || media.getSaved() != null) {
                media.setTotalInteractions(sumInter);
            }
        }
        if (metrics.avgWatchTimeMs() != null) media.setAvgWatchTimeMs(metrics.avgWatchTimeMs());
        if (metrics.totalWatchTimeMs() != null) media.setTotalWatchTimeMs(metrics.totalWatchTimeMs());
        if (metrics.followerReach() != null) media.setFollowerReach(metrics.followerReach());
        if (metrics.nonFollowerReach() != null) media.setNonFollowerReach(metrics.nonFollowerReach());

        if (media.getThumbnailStoragePath() == null || media.getThumbnailStoragePath().isBlank()) {
            String cachedPath = storageService.cacheThumbnail(item.id(), sourceThumb);
            if (cachedPath != null) {
                media.setThumbnailStoragePath(cachedPath);
            }
        }

        media.setLastSyncedAt(OffsetDateTime.now(ZoneOffset.UTC));
        return mediaRepo.save(media);
    }

    private void recordMediaInsightSnapshot(InstagramMedia media, LocalDate snapshotDate) {
        String prod = media.getMediaProductType();
        String type = media.getMediaType();
        boolean isReel = "REELS".equalsIgnoreCase(prod) || "REELS".equalsIgnoreCase(type);
        boolean isVideo = !isReel && "VIDEO".equalsIgnoreCase(type);

        if (isReel) {
            ReelInsightsSnapshot snap = reelSnapRepo
                .findByInstagramMediaIdAndSnapshotDate(media.getInstagramMediaId(), snapshotDate)
                .orElseGet(ReelInsightsSnapshot::new);
            snap.setMediaId(media.getId());
            snap.setInstagramMediaId(media.getInstagramMediaId());
            snap.setSnapshotDate(snapshotDate);
            snap.setViews(media.getCurrentViews());
            snap.setReach(media.getReach());
            snap.setLikes(media.getLikes());
            snap.setComments(media.getComments());
            snap.setShares(media.getShares());
            snap.setSaved(media.getSaved());
            snap.setTotalInteractions(media.getTotalInteractions());
            snap.setAvgWatchTimeMs(media.getAvgWatchTimeMs());
            snap.setTotalWatchTimeMs(media.getTotalWatchTimeMs());
            snap.setFollowerReach(media.getFollowerReach());
            snap.setNonFollowerReach(media.getNonFollowerReach());
            reelSnapRepo.save(snap);
        } else if (isVideo) {
            VideoInsightsSnapshot snap = videoSnapRepo
                .findByInstagramMediaIdAndSnapshotDate(media.getInstagramMediaId(), snapshotDate)
                .orElseGet(VideoInsightsSnapshot::new);
            snap.setMediaId(media.getId());
            snap.setInstagramMediaId(media.getInstagramMediaId());
            snap.setSnapshotDate(snapshotDate);
            snap.setViews(media.getCurrentViews());
            snap.setReach(media.getReach());
            snap.setLikes(media.getLikes());
            snap.setComments(media.getComments());
            snap.setShares(media.getShares());
            snap.setSaved(media.getSaved());
            snap.setTotalInteractions(media.getTotalInteractions());
            snap.setAvgWatchTimeMs(media.getAvgWatchTimeMs());
            snap.setTotalWatchTimeMs(media.getTotalWatchTimeMs());
            videoSnapRepo.save(snap);
        } else {
            PostInsightsSnapshot snap = postSnapRepo
                .findByInstagramMediaIdAndSnapshotDate(media.getInstagramMediaId(), snapshotDate)
                .orElseGet(PostInsightsSnapshot::new);
            snap.setMediaId(media.getId());
            snap.setInstagramMediaId(media.getInstagramMediaId());
            snap.setSnapshotDate(snapshotDate);
            snap.setViews(media.getCurrentViews());
            snap.setReach(media.getReach());
            snap.setLikes(media.getLikes());
            snap.setComments(media.getComments());
            snap.setShares(media.getShares());
            snap.setSaved(media.getSaved());
            snap.setTotalInteractions(media.getTotalInteractions());
            postSnapRepo.save(snap);
        }
    }

    private void upsertStoryInsight(IgStoryItem item, IgStoryMetrics sm) {
        String sourceThumb = (item.thumbnailUrl() != null && !item.thumbnailUrl().isBlank())
            ? item.thumbnailUrl()
            : item.mediaUrl();
        StoryInsight story = storyRepo.findByInstagramStoryId(item.id())
            .orElseGet(StoryInsight::new);
        story.setInstagramStoryId(item.id());
        story.setCaption(item.caption());
        story.setMediaType(item.mediaType() != null ? item.mediaType() : "IMAGE");
        story.setOriginalThumbnailUrl(sourceThumb);
        story.setPermalink(item.permalink());
        story.setPublishedAt(item.publishedAt());
        story.setExpired(false);

        if (sm.views() != null) story.setViews(sm.views());
        if (sm.impressions() != null) story.setImpressions(sm.impressions());
        if (sm.reach() != null) story.setReach(sm.reach());
        if (sm.replies() != null) story.setReplies(sm.replies());
        if (sm.tapsForward() != null) story.setTapsForward(sm.tapsForward());
        if (sm.tapsBack() != null) story.setTapsBack(sm.tapsBack());
        if (sm.exits() != null) story.setExits(sm.exits());
        if (sm.linkClicks() != null) story.setLinkClicks(sm.linkClicks());

        if ((story.getThumbnailStoragePath() == null || story.getThumbnailStoragePath().isBlank())
            && sourceThumb != null) {
            String cached = storageService.cacheThumbnail("story_" + item.id(), sourceThumb);
            if (cached != null) story.setThumbnailStoragePath(cached);
        }
        story.setLastSyncedAt(OffsetDateTime.now(ZoneOffset.UTC));
        storyRepo.save(story);
    }

    private void markExpiredStories(Set<String> activeIds) {
        for (StoryInsight existing : storyRepo.findAll()) {
            if (!activeIds.contains(existing.getInstagramStoryId()) && !existing.isExpired()) {
                existing.setExpired(true);
                storyRepo.save(existing);
            }
        }
    }

    private void upsertDailyInsight(IgDailyInsightRow row) {
        InstagramDailyInsight insight = dailyInsightRepo.findByInsightDate(row.date())
            .orElseGet(InstagramDailyInsight::new);
        insight.setInsightDate(row.date());
        if (row.views() != null) insight.setViews(row.views());
        if (row.reach() != null) insight.setReach(row.reach());
        dailyInsightRepo.save(insight);
    }

    private void upsertDailySnapshots(IgProfile profile, List<IgDailyInsightRow> dailyRows, LocalDate today) {
        List<InstagramMedia> allMedia = mediaRepo.findAll();

        long reelViews = sumMediaMetric(allMedia, "REELS", InstagramMedia::getCurrentViews);
        long videoViews = sumMediaMetric(allMedia, "VIDEO_ONLY", InstagramMedia::getCurrentViews);
        long postViews = sumMediaMetric(allMedia, "POST", InstagramMedia::getCurrentViews);
        long storyViews = storyRepo.findAll().stream()
            .filter(s -> s.getViews() != null)
            .mapToLong(StoryInsight::getViews)
            .sum();

        long combinedViews = allMedia.stream()
            .filter(m -> m.getCurrentViews() != null)
            .mapToLong(InstagramMedia::getCurrentViews)
            .sum();
        boolean hasAnyViews = allMedia.stream().anyMatch(m -> m.getCurrentViews() != null);

        Long views7d = sumInsightsSince(today.minusDays(6));
        Long views30d = sumInsightsSince(today.minusDays(29));

        ChannelStats stats = statsRepo.findBySnapshotDate(today).orElseGet(ChannelStats::new);
        stats.setSnapshotDate(today);
        stats.setSource("INSTAGRAM_API");
        stats.setRecordedAt(OffsetDateTime.now(ZoneOffset.UTC));
        if (profile.followersCount() != null) {
            stats.setFollowersCount(profile.followersCount());
            stats.setFollowers(profile.followersCount());
        }
        stats.setTotalSyncedMediaViews(hasAnyViews ? combinedViews : null);
        stats.setLast7DaysViews(views7d);
        stats.setViews7d(views7d);
        stats.setLast30DaysViews(views30d);
        statsRepo.save(stats);

        // Follower Snapshot
        FollowerSnapshot fSnap = followerSnapRepo.findBySnapshotDate(today).orElseGet(FollowerSnapshot::new);
        fSnap.setSnapshotDate(today);
        fSnap.setFollowersCount(profile.followersCount());
        fSnap.setFollowsCount(profile.followsCount());
        fSnap.setMediaCount(profile.mediaCount());
        List<FollowerSnapshot> history = followerSnapRepo.findAllByOrderBySnapshotDateAsc();
        FollowerSnapshot prev = history.stream()
            .filter(h -> h.getSnapshotDate().isBefore(today) && h.getFollowersCount() != null)
            .reduce((first, second) -> second)
            .orElse(null);
        if (prev != null && profile.followersCount() != null) {
            fSnap.setNewFollowers(profile.followersCount() - prev.getFollowersCount());
        }
        followerSnapRepo.save(fSnap);

        // Daily Metric Snapshot
        DailyMetricSnapshot dSnap = dailyMetricRepo.findBySnapshotDate(today).orElseGet(DailyMetricSnapshot::new);
        dSnap.setSnapshotDate(today);
        IgDailyInsightRow todayRow = dailyRows.stream().filter(r -> r.date().equals(today)).findFirst().orElse(null);
        if (todayRow != null) {
            dSnap.setTotalAccountViews(todayRow.views());
            dSnap.setReach(todayRow.reach());
            dSnap.setAccountsReached(todayRow.reach());
            dSnap.setProfileVisits(todayRow.profileVisits());
            dSnap.setProfileActivity(todayRow.profileActivity());
        }
        dSnap.setTotalReelViews(hasMetric(allMedia, "REELS", InstagramMedia::getCurrentViews) ? reelViews : null);
        dSnap.setTotalVideoViews(hasMetric(allMedia, "VIDEO_ONLY", InstagramMedia::getCurrentViews) ? videoViews : null);
        dSnap.setTotalPostViews(hasMetric(allMedia, "POST", InstagramMedia::getCurrentViews) ? postViews : null);
        dSnap.setTotalStoryViews(storyRepo.findAll().stream().anyMatch(s -> s.getViews() != null) ? storyViews : null);
        dSnap.setTotalLikes(sumNullable(allMedia, InstagramMedia::getLikes));
        dSnap.setTotalComments(sumNullable(allMedia, InstagramMedia::getComments));
        dSnap.setTotalShares(sumNullable(allMedia, InstagramMedia::getShares));
        dSnap.setTotalSaves(sumNullable(allMedia, InstagramMedia::getSaved));
        dSnap.setTotalInteractions(sumNullable(allMedia, InstagramMedia::getTotalInteractions));
        dailyMetricRepo.save(dSnap);

        dailyInsightRepo.findByInsightDate(today).ifPresent(di -> {
            if (profile.followersCount() != null) {
                di.setFollowersCount(profile.followersCount());
                dailyInsightRepo.save(di);
            }
        });
    }

    private long sumMediaMetric(List<InstagramMedia> items, String bucket, java.util.function.Function<InstagramMedia, Long> getter) {
        return items.stream()
            .filter(m -> matchesBucket(m, bucket))
            .map(getter)
            .filter(java.util.Objects::nonNull)
            .mapToLong(Long::longValue)
            .sum();
    }

    private boolean hasMetric(List<InstagramMedia> items, String bucket, java.util.function.Function<InstagramMedia, Long> getter) {
        return items.stream().filter(m -> matchesBucket(m, bucket)).map(getter).anyMatch(java.util.Objects::nonNull);
    }

    private Long sumNullable(List<InstagramMedia> items, java.util.function.Function<InstagramMedia, Long> getter) {
        boolean any = items.stream().map(getter).anyMatch(java.util.Objects::nonNull);
        if (!any) return null;
        return items.stream().map(getter).filter(java.util.Objects::nonNull).mapToLong(Long::longValue).sum();
    }

    private boolean matchesBucket(InstagramMedia m, String bucket) {
        boolean isReel = "REELS".equalsIgnoreCase(m.getMediaProductType()) || "REELS".equalsIgnoreCase(m.getMediaType());
        boolean isVideo = !isReel && "VIDEO".equalsIgnoreCase(m.getMediaType());
        return switch (bucket) {
            case "REELS" -> isReel;
            case "VIDEO_ONLY" -> isVideo;
            case "POST" -> !isReel && !isVideo;
            default -> true;
        };
    }

    private Long sumInsightsSince(LocalDate fromDate) {
        List<InstagramDailyInsight> rows = dailyInsightRepo
            .findByInsightDateGreaterThanEqualOrderByInsightDateAsc(fromDate);
        boolean anyViews = rows.stream().anyMatch(r -> r.getViews() != null);
        if (!anyViews) return null;
        return rows.stream().filter(r -> r.getViews() != null).mapToLong(InstagramDailyInsight::getViews).sum();
    }

    private void maybeRefreshLongLivedToken() {
        if (tokenExpiresAt == null || activeMetaAppId.isBlank() || activeMetaAppSecret.isBlank()) return;
        if (tokenExpiresAt.isAfter(OffsetDateTime.now(ZoneOffset.UTC).plusDays(7))) return;
        var refreshed = graphClient.refreshLongLivedToken(activeAccessToken, activeMetaAppId, activeMetaAppSecret);
        if (refreshed != null && refreshed.accessToken() != null && !refreshed.accessToken().isBlank()) {
            this.activeAccessToken = refreshed.accessToken();
            if (refreshed.expiresInSeconds() != null) {
                this.tokenExpiresAt = OffsetDateTime.now(ZoneOffset.UTC).plusSeconds(refreshed.expiresInSeconds());
            }
            connectionRepo.findTopByOrderByUpdatedAtDesc().ifPresent(conn -> {
                conn.setAccessToken(this.activeAccessToken);
                conn.setTokenExpiresAt(this.tokenExpiresAt);
                connectionRepo.save(conn);
            });
            log.info("Refreshed long-lived Instagram access token successfully.");
        }
    }

    private OffsetDateTime parseExpiry(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return OffsetDateTime.parse(raw.trim());
        } catch (Exception ignored) {
            return null;
        }
    }

    private String urlEnc(String value) {
        return URLEncoder.encode(value != null ? value : "", StandardCharsets.UTF_8);
    }
}
