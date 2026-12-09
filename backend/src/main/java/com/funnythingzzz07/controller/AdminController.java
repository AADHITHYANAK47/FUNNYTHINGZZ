package com.funnythingzzz07.controller;

import com.funnythingzzz07.dto.ApiDtos.*;
import com.funnythingzzz07.entity.ChannelStats;
import com.funnythingzzz07.entity.CollaborationEnquiry;
import com.funnythingzzz07.entity.InstagramMedia;
import com.funnythingzzz07.entity.Project;
import com.funnythingzzz07.entity.Reel;
import com.funnythingzzz07.repository.ChannelStatsRepository;
import com.funnythingzzz07.repository.CollaborationEnquiryRepository;
import com.funnythingzzz07.repository.InstagramMediaRepository;
import com.funnythingzzz07.repository.ProjectRepository;
import com.funnythingzzz07.repository.ReelRepository;
import com.funnythingzzz07.service.AnalyticsService;
import com.funnythingzzz07.service.InstagramSyncService;
import com.funnythingzzz07.service.StoryCategorizer;
import com.funnythingzzz07.service.SupabaseStorageService;
import com.funnythingzzz07.service.WindsorSnapshotImportService;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProjectRepository projectRepo;
    private final ReelRepository reelRepo;
    private final ChannelStatsRepository statsRepo;
    private final CollaborationEnquiryRepository enquiryRepo;
    private final InstagramMediaRepository mediaRepo;
    private final AnalyticsService analyticsService;
    private final InstagramSyncService syncService;
    private final SupabaseStorageService storageService;
    private final WindsorSnapshotImportService windsorImportService;

    public AdminController(
        ProjectRepository projectRepo,
        ReelRepository reelRepo,
        ChannelStatsRepository statsRepo,
        CollaborationEnquiryRepository enquiryRepo,
        InstagramMediaRepository mediaRepo,
        AnalyticsService analyticsService,
        InstagramSyncService syncService,
        SupabaseStorageService storageService,
        WindsorSnapshotImportService windsorImportService
    ) {
        this.projectRepo = projectRepo;
        this.reelRepo = reelRepo;
        this.statsRepo = statsRepo;
        this.enquiryRepo = enquiryRepo;
        this.mediaRepo = mediaRepo;
        this.analyticsService = analyticsService;
        this.syncService = syncService;
        this.storageService = storageService;
        this.windsorImportService = windsorImportService;
    }

    @GetMapping("/projects")
    public List<Project> listAllProjects() {
        return projectRepo.findAllByOrderByCreatedAtAsc();
    }

    @PostMapping("/projects")
    public ResponseEntity<Project> createProject(@Valid @RequestBody ProjectUpsertRequest req) {
        if (projectRepo.findBySlug(req.slug()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Project slug already exists");
        }
        Project project = new Project();
        applyProject(project, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(projectRepo.save(project));
    }

    @PutMapping("/projects/{id}")
    public Project updateProject(@PathVariable UUID id, @Valid @RequestBody ProjectUpsertRequest req) {
        Project project = projectRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
        projectRepo.findBySlug(req.slug())
            .filter(existing -> !existing.getId().equals(id))
            .ifPresent(ignored -> {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Project slug already exists");
            });
        applyProject(project, req);
        return projectRepo.save(project);
    }

    @DeleteMapping("/projects/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProject(@PathVariable UUID id) {
        if (!projectRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found");
        }
        projectRepo.deleteById(id);
    }

    @GetMapping("/reels")
    public List<Reel> listAllReels() {
        return reelRepo.findAllByOrderByFeaturedDescPublishedAtDescCreatedAtAsc();
    }

    @PostMapping("/reels")
    public ResponseEntity<Reel> createReel(@Valid @RequestBody ReelUpsertRequest req) {
        Reel reel = new Reel();
        applyReel(reel, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(reelRepo.save(reel));
    }

    @PutMapping("/reels/{id}")
    public Reel updateReel(@PathVariable UUID id, @Valid @RequestBody ReelUpsertRequest req) {
        Reel reel = reelRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reel not found"));
        applyReel(reel, req);
        return reelRepo.save(reel);
    }

    @DeleteMapping("/reels/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReel(@PathVariable UUID id) {
        if (!reelRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reel not found");
        }
        reelRepo.deleteById(id);
    }

    // Instagram Media management & manual import fallback
    @GetMapping("/media")
    public List<InstagramMediaResponse> listAllInstagramMedia() {
        return analyticsService.listAllMediaForAdmin();
    }

    @PostMapping("/media/import")
    public ResponseEntity<InstagramMediaResponse> importManualInstagramMedia(
        @Valid @RequestBody ManualInstagramMediaImportRequest req
    ) {
        String mediaKey = (req.instagramMediaId() != null && !req.instagramMediaId().isBlank())
            ? req.instagramMediaId().trim()
            : deriveMediaIdFromPermalink(req.permalink().trim());

        InstagramMedia media = mediaRepo.findByInstagramMediaId(mediaKey).orElseGet(InstagramMedia::new);
        boolean isNew = (media.getId() == null);

        media.setInstagramMediaId(mediaKey);
        media.setPermalink(req.permalink().trim());
        media.setOriginalThumbnailUrl(req.originalThumbnailUrl().trim());
        media.setTitle(req.title().trim());
        media.setCaption(blankToNull(req.caption()));
        media.setMediaType(req.mediaType().trim().toUpperCase());
        media.setCategory(StoryCategorizer.normalizeCategory(req.category()));
        media.setPublishedAt(req.publishedAt());
        media.setCurrentViews(req.currentViews());
        media.setReach(req.reach());
        media.setLikes(req.likes());
        media.setComments(req.comments());
        media.setShares(req.shares());
        media.setSaved(req.saved());
        if (req.likes() != null || req.comments() != null || req.shares() != null || req.saved() != null) {
            long inter = (req.likes() != null ? req.likes() : 0L)
                + (req.comments() != null ? req.comments() : 0L)
                + (req.shares() != null ? req.shares() : 0L)
                + (req.saved() != null ? req.saved() : 0L);
            media.setTotalInteractions(inter);
        }
        media.setFeatured(req.isFeatured());
        media.setPublished(req.isPublished());
        media.setLastSyncedAt(OffsetDateTime.now(ZoneOffset.UTC));

        String cached = storageService.cacheThumbnail(mediaKey, req.originalThumbnailUrl().trim());
        if (cached != null) {
            media.setThumbnailStoragePath(cached);
        }

        InstagramMedia saved = mediaRepo.save(media);
        return ResponseEntity.status(isNew ? HttpStatus.CREATED : HttpStatus.OK)
            .body(analyticsService.toResponse(saved));
    }

    @PutMapping("/media/{id}")
    public InstagramMediaResponse updateInstagramMedia(
        @PathVariable UUID id,
        @Valid @RequestBody InstagramMediaUpdateRequest req
    ) {
        InstagramMedia media = mediaRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Instagram media not found"));
        media.setTitle(req.title().trim());
        media.setCategory(StoryCategorizer.normalizeCategory(req.category()));
        if (req.caption() != null) {
            media.setCaption(blankToNull(req.caption()));
        }
        media.setCurrentViews(req.currentViews());
        media.setLikes(req.likes());
        media.setComments(req.comments());
        media.setShares(req.shares());
        media.setSaved(req.saved());
        media.setFeatured(req.isFeatured());
        media.setPublished(req.isPublished());
        return analyticsService.toResponse(mediaRepo.save(media));
    }

    @DeleteMapping("/media/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteInstagramMedia(@PathVariable UUID id) {
        if (!mediaRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Instagram media not found");
        }
        mediaRepo.deleteById(id);
    }

    // Instagram Graph API Connect, OAuth, Discovery & Sync endpoints
    @GetMapping("/oauth/url")
    public java.util.Map<String, String> buildOAuthUrl(
        @RequestParam String redirectUri,
        @RequestParam(defaultValue = "ft07_oauth") String state
    ) {
        return java.util.Map.of("url", syncService.buildOAuthUrl(redirectUri, state));
    }

    @PostMapping("/oauth/exchange")
    public SyncStatusResponse exchangeOAuthCode(@Valid @RequestBody OAuthExchangeRequest req) {
        return syncService.completeOAuthExchange(req.code(), req.redirectUri());
    }

    @PostMapping("/sync/discover")
    public List<InstagramConnectedPageDto> discoverConnectedPages(@Valid @RequestBody InstagramDiscoverRequest req) {
        return syncService.discoverConnectedPages(req.accessToken());
    }

    @PostMapping("/sync/connect")
    public SyncStatusResponse connectAndSync(@Valid @RequestBody InstagramConnectRequest req) {
        return syncService.connectAndSync(req);
    }

    @PostMapping({"/collect", "/sync/now"})
    public SyncStatusResponse triggerOneTimeCollection() {
        return syncService.syncNow("ONE_TIME_COLLECTION");
    }

    @PostMapping("/import-snapshot")
    public SnapshotImportResponse importWindsorSnapshot(@RequestBody String rawJson) {
        return windsorImportService.importSnapshotJson(rawJson);
    }

    @GetMapping("/sync/status")
    public SyncStatusResponse syncStatus() {
        return syncService.getSyncStatus();
    }

    @GetMapping("/stats")
    public List<ChannelStats> listStats() {
        return statsRepo.findAll();
    }

    @PostMapping("/stats")
    public ResponseEntity<ChannelStats> recordStats(@Valid @RequestBody ChannelStatsUpsertRequest req) {
        if (req.periodEnd().isBefore(req.periodStart())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "periodEnd cannot precede periodStart");
        }
        ChannelStats stats = new ChannelStats();
        stats.setFollowers(req.followers());
        stats.setFollowersCount(req.followers());
        stats.setViews7d(req.views7d());
        stats.setLast7DaysViews(req.views7d());
        stats.setPeriodStart(req.periodStart());
        stats.setPeriodEnd(req.periodEnd());
        stats.setSource("MANUAL_HISTORICAL");
        return ResponseEntity.status(HttpStatus.CREATED).body(statsRepo.save(stats));
    }

    @GetMapping("/enquiries")
    public List<CollaborationEnquiry> listEnquiries() {
        return enquiryRepo.findAllByOrderByCreatedAtDesc();
    }

    @PatchMapping("/enquiries/{id}/status")
    public CollaborationEnquiry updateEnquiryStatus(
        @PathVariable UUID id,
        @Valid @RequestBody EnquiryStatusUpdateRequest req
    ) {
        CollaborationEnquiry enquiry = enquiryRepo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enquiry not found"));
        enquiry.setStatus(req.status());
        return enquiryRepo.save(enquiry);
    }

    private void applyProject(Project project, ProjectUpsertRequest req) {
        project.setSlug(req.slug().trim());
        project.setTitle(req.title().trim());
        project.setDescription(req.description().trim());
        project.setCategory(req.category().trim());
        project.setThumbnailUrl(req.thumbnailUrl().trim());
        project.setInstagramUrl(blankToNull(req.instagramUrl()));
        project.setPublished(req.published());
        project.setFeatured(req.featured());
    }

    private void applyReel(Reel reel, ReelUpsertRequest req) {
        reel.setTitle(req.title().trim());
        reel.setDescription(req.description().trim());
        reel.setCategory(req.category().trim());
        reel.setThumbnailUrl(req.thumbnailUrl().trim());
        reel.setInstagramUrl(blankToNull(req.instagramUrl()));
        reel.setViews(req.views());
        reel.setPublishedAt(req.publishedAt());
        reel.setFeatured(req.featured());
    }

    private String deriveMediaIdFromPermalink(String permalink) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(permalink.getBytes(StandardCharsets.UTF_8));
            return "manual_" + HexFormat.of().formatHex(hash, 0, 12);
        } catch (Exception ex) {
            return "manual_" + Math.abs(permalink.hashCode());
        }
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
