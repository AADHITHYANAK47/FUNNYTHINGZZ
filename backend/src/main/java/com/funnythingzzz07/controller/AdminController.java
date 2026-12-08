package com.funnythingzzz07.controller;

import com.funnythingzzz07.dto.ApiDtos.*;
import com.funnythingzzz07.entity.ChannelStats;
import com.funnythingzzz07.entity.CollaborationEnquiry;
import com.funnythingzzz07.entity.Project;
import com.funnythingzzz07.entity.Reel;
import com.funnythingzzz07.repository.ChannelStatsRepository;
import com.funnythingzzz07.repository.CollaborationEnquiryRepository;
import com.funnythingzzz07.repository.ProjectRepository;
import com.funnythingzzz07.repository.ReelRepository;
import jakarta.validation.Valid;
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

    public AdminController(
        ProjectRepository projectRepo,
        ReelRepository reelRepo,
        ChannelStatsRepository statsRepo,
        CollaborationEnquiryRepository enquiryRepo
    ) {
        this.projectRepo = projectRepo;
        this.reelRepo = reelRepo;
        this.statsRepo = statsRepo;
        this.enquiryRepo = enquiryRepo;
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
        stats.setViews7d(req.views7d());
        stats.setPeriodStart(req.periodStart());
        stats.setPeriodEnd(req.periodEnd());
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

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
