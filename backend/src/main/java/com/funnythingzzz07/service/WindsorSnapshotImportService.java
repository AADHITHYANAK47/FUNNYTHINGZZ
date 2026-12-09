package com.funnythingzzz07.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.funnythingzzz07.dto.ApiDtos.SnapshotImportResponse;
import com.funnythingzzz07.entity.*;
import com.funnythingzzz07.repository.*;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WindsorSnapshotImportService {

    private static final Logger log = LoggerFactory.getLogger(WindsorSnapshotImportService.class);
    private static final DateTimeFormatter WINDSOR_TS_FMT =
        DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ssxx", Locale.US);
    private static final String WINDSOR_IG_USER_ID = "windsor_funny_thingzzz_07";

    private final ObjectMapper objectMapper;
    private final InstagramAccountRepository accountRepo;
    private final InstagramMediaRepository mediaRepo;
    private final ReelInsightsSnapshotRepository reelSnapRepo;
    private final PostInsightsSnapshotRepository postSnapRepo;
    private final StoryInsightRepository storyRepo;
    private final InstagramDailyInsightRepository dailyInsightRepo;
    private final DailyMetricSnapshotRepository dailyMetricRepo;
    private final FollowerSnapshotRepository followerSnapRepo;
    private final ChannelStatsRepository statsRepo;
    private final SyncLogRepository syncLogRepo;
    private final boolean autoImport;

    public WindsorSnapshotImportService(
        ObjectMapper objectMapper,
        InstagramAccountRepository accountRepo,
        InstagramMediaRepository mediaRepo,
        ReelInsightsSnapshotRepository reelSnapRepo,
        PostInsightsSnapshotRepository postSnapRepo,
        StoryInsightRepository storyRepo,
        InstagramDailyInsightRepository dailyInsightRepo,
        DailyMetricSnapshotRepository dailyMetricRepo,
        FollowerSnapshotRepository followerSnapRepo,
        ChannelStatsRepository statsRepo,
        SyncLogRepository syncLogRepo,
        @Value("${app.windsor.auto-import:true}") boolean autoImport
    ) {
        this.objectMapper = objectMapper;
        this.accountRepo = accountRepo;
        this.mediaRepo = mediaRepo;
        this.reelSnapRepo = reelSnapRepo;
        this.postSnapRepo = postSnapRepo;
        this.storyRepo = storyRepo;
        this.dailyInsightRepo = dailyInsightRepo;
        this.dailyMetricRepo = dailyMetricRepo;
        this.followerSnapRepo = followerSnapRepo;
        this.statsRepo = statsRepo;
        this.syncLogRepo = syncLogRepo;
        this.autoImport = autoImport;
    }

    @Transactional
    public SnapshotImportResponse importBundledSnapshotIfEmpty() {
        if (!autoImport) {
            return new SnapshotImportResponse(0, 0, 0, "Auto-import disabled");
        }
        if (mediaRepo.count() > 0 && accountRepo.count() > 0) {
            return new SnapshotImportResponse(0, 0, 0, "Snapshot already loaded");
        }
        try {
            ClassPathResource resource = new ClassPathResource("data/windsor_snapshot.json");
            if (!resource.exists()) {
                return new SnapshotImportResponse(0, 0, 0, "Bundled snapshot not found");
            }
            String json;
            try (InputStream is = resource.getInputStream()) {
                json = new String(is.readAllBytes(), StandardCharsets.UTF_8);
            }
            return importSnapshotJson(json);
        } catch (Exception ex) {
            log.warn("Failed to auto-import bundled Windsor snapshot: {}", ex.getMessage());
            return new SnapshotImportResponse(0, 0, 0, "Auto-import failed: " + ex.getMessage());
        }
    }

    @Transactional
    public SnapshotImportResponse importSnapshotJson(String rawJson) {
        OffsetDateTime startedAt = OffsetDateTime.now();
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            OffsetDateTime syncTs = OffsetDateTime.now();

            JsonNode accNode = root.path("account");
            JsonNode periodNode = root.path("collection_period");
            LocalDate periodFrom = parseDateOrNull(textOrNull(periodNode, "from"));
            LocalDate periodTo = parseDateOrNull(textOrNull(periodNode, "to"));
            LocalDate snapshotDate = periodTo != null ? periodTo : LocalDate.now();

            InstagramAccount account = accountRepo.findByIgUserId(WINDSOR_IG_USER_ID)
                .orElseGet(InstagramAccount::new);
            account.setIgUserId(WINDSOR_IG_USER_ID);
            account.setUsername(accNode.path("username").asText("funny_thingzzz_07"));
            account.setName(textOrNull(accNode, "display_name"));
            account.setBiography(textOrNull(accNode, "bio"));
            account.setWebsite(textOrNull(accNode, "website"));
            account.setFollowersCount(intOrNull(accNode, "followers"));
            account.setFollowsCount(intOrNull(accNode, "following"));
            account.setMediaCount(intOrNull(accNode, "total_media_count"));
            account.setLastSyncedAt(syncTs);
            accountRepo.save(account);

            int mediaImported = 0;
            long totalMediaViews = 0L;
            JsonNode mediaArray = root.path("media_records");
            if (mediaArray.isArray()) {
                for (JsonNode mNode : mediaArray) {
                    String mediaId = textOrNull(mNode, "media_id");
                    if (mediaId == null || mediaId.isBlank()) {
                        continue;
                    }
                    String mediaType = mNode.path("media_type").asText("REELS").toUpperCase(Locale.ROOT);
                    String permalink = textOrNull(mNode, "permalink");
                    Long views = longOrNull(mNode, "views");
                    Long reach = longOrNull(mNode, "reach");
                    Long likes = longOrNull(mNode, "likes");
                    Long comments = longOrNull(mNode, "comments");
                    Long shares = longOrNull(mNode, "shares");
                    Long saves = longOrNull(mNode, "saves");
                    Long interactions = longOrNull(mNode, "interactions");
                    Long avgWatchMs = longOrNull(mNode, "avg_watch_time_ms");
                    Double skipRate = doubleOrNull(mNode, "skip_rate");
                    OffsetDateTime publishedAt = parseTimestamp(textOrNull(mNode, "published_at_utc"));

                    InstagramMedia entity = mediaRepo.findByInstagramMediaId(mediaId)
                        .orElseGet(InstagramMedia::new);
                    entity.setInstagramMediaId(mediaId);
                    entity.setMediaType(mediaType);
                    entity.setMediaProductType("REELS".equals(mediaType) ? "REELS" : "FEED");
                    entity.setPermalink(permalink);
                    entity.setPublishedAt(publishedAt);
                    entity.setCurrentViews(views);
                    entity.setReach(reach);
                    entity.setLikes(likes);
                    entity.setComments(comments);
                    entity.setShares(shares);
                    entity.setSaved(saves);
                    entity.setTotalInteractions(interactions);
                    entity.setAvgWatchTimeMs(avgWatchMs);
                    entity.setSkipRate(skipRate);
                    if (entity.getCategory() == null || entity.getCategory().isBlank()) {
                        entity.setCategory("Other AI Entertainment");
                    }
                    if (entity.getTitle() == null || entity.getTitle().isBlank()) {
                        entity.setTitle(buildNonFabricatedTitle(mediaType, permalink, mediaId));
                    }
                    entity.setPublished(true);
                    entity.setFeatured(views != null && views >= 200_000L);
                    entity.setLastSyncedAt(syncTs);

                    InstagramMedia savedMedia = mediaRepo.save(entity);
                    saveMediaSnapshot(savedMedia, snapshotDate);

                    if (views != null) {
                        totalMediaViews += views;
                    }
                    mediaImported++;
                }
            }

            int storiesImported = 0;
            JsonNode storyArray = root.path("story_records");
            if (storyArray.isArray()) {
                for (JsonNode sNode : storyArray) {
                    String storyId = textOrNull(sNode, "story_id");
                    if (storyId == null || storyId.isBlank()) {
                        continue;
                    }
                    StoryInsight story = storyRepo.findByInstagramStoryId(storyId)
                        .orElseGet(StoryInsight::new);
                    story.setInstagramStoryId(storyId);
                    story.setMediaType("STORY");
                    story.setPublishedAt(parseTimestamp(textOrNull(sNode, "published_at_utc")));
                    story.setViews(longOrNull(sNode, "views"));
                    story.setReach(longOrNull(sNode, "reach"));
                    story.setReplies(longOrNull(sNode, "replies"));
                    story.setShares(longOrNull(sNode, "shares"));
                    story.setExits(longOrNull(sNode, "exits"));
                    story.setTapsBack(longOrNull(sNode, "taps_back"));
                    story.setTapsForward(longOrNull(sNode, "taps_forward"));
                    story.setSwipeForward(longOrNull(sNode, "swipe_forward"));
                    story.setExpired(false);
                    story.setLastSyncedAt(syncTs);
                    storyRepo.save(story);
                    storiesImported++;
                }
            }

            List<JsonNode> dailyRows = new ArrayList<>();
            JsonNode dailyArray = root.path("daily_account_insights");
            if (dailyArray.isArray()) {
                for (JsonNode dNode : dailyArray) {
                    if (parseDateOrNull(textOrNull(dNode, "date")) != null) {
                        dailyRows.add(dNode);
                    }
                }
                dailyRows.sort(Comparator.comparing(n -> LocalDate.parse(n.get("date").asText())));
            }

            int dailyImported = 0;
            LocalDate lastDailyDate = snapshotDate;
            long last7Views = 0L;
            long last30Views = 0L;
            int totalDays = dailyRows.size();

            for (int i = 0; i < totalDays; i++) {
                JsonNode dNode = dailyRows.get(i);
                LocalDate date = LocalDate.parse(dNode.get("date").asText());
                Long views = longOrNull(dNode, "views");
                Long reach = longOrNull(dNode, "reach");
                Long interactions = longOrNull(dNode, "interactions");
                Long likes = longOrNull(dNode, "likes");
                Long comments = longOrNull(dNode, "comments");
                Long shares = longOrNull(dNode, "shares");
                Long saves = longOrNull(dNode, "saves");
                Integer newFollowers = intOrNull(dNode, "new_followers");
                boolean isLastDay = (i == totalDays - 1);

                InstagramDailyInsight di = dailyInsightRepo.findByInsightDate(date)
                    .orElseGet(InstagramDailyInsight::new);
                di.setInsightDate(date);
                di.setViews(views);
                di.setReach(reach);
                di.setInteractions(interactions);
                di.setLikes(likes);
                di.setComments(comments);
                di.setShares(shares);
                di.setSaves(saves);
                di.setNewFollowers(newFollowers);
                if (isLastDay) {
                    di.setFollowersCount(account.getFollowersCount());
                }
                dailyInsightRepo.save(di);

                DailyMetricSnapshot dm = dailyMetricRepo.findBySnapshotDate(date)
                    .orElseGet(DailyMetricSnapshot::new);
                dm.setSnapshotDate(date);
                dm.setTotalAccountViews(views);
                dm.setReach(reach);
                dm.setAccountsReached(reach);
                dm.setTotalInteractions(interactions);
                dm.setTotalLikes(likes);
                dm.setTotalComments(comments);
                dm.setTotalShares(shares);
                dm.setTotalSaves(saves);
                dailyMetricRepo.save(dm);

                FollowerSnapshot fs = followerSnapRepo.findBySnapshotDate(date)
                    .orElseGet(FollowerSnapshot::new);
                fs.setSnapshotDate(date);
                fs.setNewFollowers(newFollowers);
                if (isLastDay) {
                    fs.setFollowersCount(account.getFollowersCount());
                    fs.setFollowsCount(account.getFollowsCount());
                    fs.setMediaCount(account.getMediaCount());
                }
                followerSnapRepo.save(fs);

                if (views != null) {
                    if (i >= Math.max(0, totalDays - 7)) {
                        last7Views += views;
                    }
                    if (i >= Math.max(0, totalDays - 30)) {
                        last30Views += views;
                    }
                }
                lastDailyDate = date;
                dailyImported++;
            }

            if (totalDays > 0 || account.getFollowersCount() != null) {
                ChannelStats stats = statsRepo.findBySnapshotDate(lastDailyDate)
                    .orElseGet(ChannelStats::new);
                stats.setSnapshotDate(lastDailyDate);
                stats.setSource("INSTAGRAM_API");
                stats.setFollowersCount(account.getFollowersCount());
                stats.setFollowers(account.getFollowersCount());
                stats.setTotalSyncedMediaViews(totalMediaViews);
                stats.setLast7DaysViews(totalDays > 0 ? last7Views : null);
                stats.setLast30DaysViews(totalDays > 0 ? last30Views : null);
                stats.setLast7DaysViews(totalDays > 0 ? last7Views : null);
                stats.setViews7d(totalDays > 0 ? last7Views : null);
                stats.setPeriodStart(periodFrom != null ? periodFrom : (totalDays > 0 ? LocalDate.parse(dailyRows.get(0).get("date").asText()) : lastDailyDate));
                stats.setPeriodEnd(lastDailyDate);
                statsRepo.save(stats);
            }

            SyncLog logEntry = new SyncLog();
            logEntry.setSyncType("WINDSOR_ONE_TIME_SNAPSHOT");
            logEntry.setStatus("SUCCESS");
            logEntry.setItemsSynced(mediaImported + storiesImported + dailyImported);
            logEntry.setStartedAt(startedAt);
            logEntry.setCompletedAt(OffsetDateTime.now());
            syncLogRepo.save(logEntry);

            log.info("Imported Windsor snapshot: {} media, {} stories, {} daily rows", mediaImported, storiesImported, dailyImported);
            return new SnapshotImportResponse(
                mediaImported,
                storiesImported,
                dailyImported,
                "Imported Windsor one-time snapshot successfully"
            );
        } catch (Exception ex) {
            SyncLog fail = new SyncLog();
            fail.setSyncType("WINDSOR_ONE_TIME_SNAPSHOT");
            fail.setStatus("FAILED");
            fail.setErrorMessage(ex.getMessage());
            fail.setStartedAt(startedAt);
            fail.setCompletedAt(OffsetDateTime.now());
            syncLogRepo.save(fail);
            throw new IllegalStateException("Failed to import Windsor snapshot JSON: " + ex.getMessage(), ex);
        }
    }

    private void saveMediaSnapshot(InstagramMedia media, LocalDate snapshotDate) {
        if ("REELS".equalsIgnoreCase(media.getMediaType()) || "REELS".equalsIgnoreCase(media.getMediaProductType())) {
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
            reelSnapRepo.save(snap);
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

    private static String buildNonFabricatedTitle(String mediaType, String permalink, String mediaId) {
        String code = mediaId;
        if (permalink != null && !permalink.isBlank()) {
            String trimmed = permalink.endsWith("/") ? permalink.substring(0, permalink.length() - 1) : permalink;
            int idx = trimmed.lastIndexOf('/');
            if (idx >= 0 && idx + 1 < trimmed.length()) {
                code = trimmed.substring(idx + 1);
            }
        }
        if ("IMAGE".equalsIgnoreCase(mediaType) || "CAROUSEL_ALBUM".equalsIgnoreCase(mediaType)) {
            return "Post • " + code;
        }
        return "Reel • " + code;
    }

    private static OffsetDateTime parseTimestamp(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return OffsetDateTime.parse(raw, WINDSOR_TS_FMT);
        } catch (DateTimeParseException ignored) {
            return OffsetDateTime.parse(raw);
        }
    }

    private static LocalDate parseDateOrNull(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        return LocalDate.parse(raw);
    }

    private static String textOrNull(JsonNode node, String field) {
        if (node == null || node.isMissingNode()) return null;
        JsonNode val = node.get(field);
        if (val == null || val.isNull() || val.isMissingNode()) return null;
        String s = val.asText();
        return s.isBlank() ? null : s;
    }

    private static Long longOrNull(JsonNode node, String field) {
        if (node == null || node.isMissingNode()) return null;
        JsonNode val = node.get(field);
        return (val == null || val.isNull() || val.isMissingNode()) ? null : val.asLong();
    }

    private static Integer intOrNull(JsonNode node, String field) {
        if (node == null || node.isMissingNode()) return null;
        JsonNode val = node.get(field);
        return (val == null || val.isNull() || val.isMissingNode()) ? null : val.asInt();
    }

    private static Double doubleOrNull(JsonNode node, String field) {
        if (node == null || node.isMissingNode()) return null;
        JsonNode val = node.get(field);
        return (val == null || val.isNull() || val.isMissingNode()) ? null : val.asDouble();
    }
}
