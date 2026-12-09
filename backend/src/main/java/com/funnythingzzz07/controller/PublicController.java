package com.funnythingzzz07.controller;

import com.funnythingzzz07.dto.ApiDtos.AnalyticsSummaryResponse;
import com.funnythingzzz07.dto.ApiDtos.EnquiryRequest;
import com.funnythingzzz07.dto.ApiDtos.EnquirySubmittedResponse;
import com.funnythingzzz07.dto.ApiDtos.InstagramMediaResponse;
import com.funnythingzzz07.dto.ApiDtos.StoryCollectionInfo;
import com.funnythingzzz07.entity.ChannelStats;
import com.funnythingzzz07.entity.CollaborationEnquiry;
import com.funnythingzzz07.entity.Project;
import com.funnythingzzz07.entity.Reel;
import com.funnythingzzz07.repository.ChannelStatsRepository;
import com.funnythingzzz07.repository.CollaborationEnquiryRepository;
import com.funnythingzzz07.repository.ProjectRepository;
import com.funnythingzzz07.repository.ReelRepository;
import com.funnythingzzz07.service.AnalyticsService;
import jakarta.validation.Valid;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class PublicController {

    private final ProjectRepository projectRepo;
    private final ReelRepository reelRepo;
    private final ChannelStatsRepository statsRepo;
    private final CollaborationEnquiryRepository enquiryRepo;
    private final AnalyticsService analyticsService;

    public PublicController(
        ProjectRepository projectRepo,
        ReelRepository reelRepo,
        ChannelStatsRepository statsRepo,
        CollaborationEnquiryRepository enquiryRepo,
        AnalyticsService analyticsService
    ) {
        this.projectRepo = projectRepo;
        this.reelRepo = reelRepo;
        this.statsRepo = statsRepo;
        this.enquiryRepo = enquiryRepo;
        this.analyticsService = analyticsService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "ok", "service", "funnythingzzz07-api", "timestamp", OffsetDateTime.now().toString());
    }

    @GetMapping("/projects")
    public List<Project> listPublishedProjects(
        @RequestParam(required = false) Boolean featured,
        @RequestParam(required = false) String category
    ) {
        return projectRepo.findByPublishedTrueOrderByFeaturedDescCreatedAtAsc().stream()
            .filter(p -> featured == null || p.isFeatured() == featured)
            .filter(p -> category == null || category.isBlank() || p.getCategory().equalsIgnoreCase(category.trim()))
            .toList();
    }

    @GetMapping("/reels")
    public List<Reel> listReels(
        @RequestParam(required = false) Boolean featured,
        @RequestParam(required = false) String category
    ) {
        return reelRepo.findAllByOrderByFeaturedDescPublishedAtDescCreatedAtAsc().stream()
            .filter(r -> featured == null || r.isFeatured() == featured)
            .filter(r -> category == null || category.isBlank() || r.getCategory().equalsIgnoreCase(category.trim()))
            .toList();
    }

    @GetMapping("/media")
    public List<InstagramMediaResponse> listPublishedMedia(
        @RequestParam(required = false) String category,
        @RequestParam(required = false) Boolean featured
    ) {
        return analyticsService.listPublishedMedia(category, featured);
    }

    @GetMapping("/media/collections")
    public List<StoryCollectionInfo> listStoryCollections() {
        return analyticsService.listCollections();
    }

    @GetMapping("/analytics/summary")
    public AnalyticsSummaryResponse analyticsSummary() {
        return analyticsService.getAnalyticsSummary();
    }

    @GetMapping("/stats/latest")
    public ResponseEntity<ChannelStats> latestStats() {
        return statsRepo.findTopByOrderByUpdatedAtDesc()
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/enquiries")
    public ResponseEntity<EnquirySubmittedResponse> submitEnquiry(@Valid @RequestBody EnquiryRequest req) {
        if (req.companyWebsiteTrap() != null && !req.companyWebsiteTrap().isBlank()) {
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(
                new EnquirySubmittedResponse(UUID.randomUUID(), "RECEIVED", OffsetDateTime.now(), "Thank you for reaching out.")
            );
        }

        CollaborationEnquiry enquiry = new CollaborationEnquiry();
        enquiry.setBrandName(req.brandName().trim());
        enquiry.setContactName(req.contactName().trim());
        enquiry.setBusinessEmail(req.businessEmail().trim());
        enquiry.setWebsiteOrInstagram(blankToNull(req.websiteOrInstagram()));
        enquiry.setCollaborationType(req.collaborationType().trim());
        enquiry.setBudget(blankToNull(req.budget()));
        enquiry.setMessage(req.message().trim());
        enquiry.setStatus("NEW");

        CollaborationEnquiry saved = enquiryRepo.save(enquiry);
        return ResponseEntity.status(HttpStatus.CREATED).body(
            new EnquirySubmittedResponse(
                saved.getId(),
                saved.getStatus(),
                saved.getCreatedAt(),
                "Collaboration enquiry received. We will review and respond via email."
            )
        );
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
