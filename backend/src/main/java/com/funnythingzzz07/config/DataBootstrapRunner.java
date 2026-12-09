package com.funnythingzzz07.config;

import com.funnythingzzz07.entity.AdminUser;
import com.funnythingzzz07.entity.ChannelStats;
import com.funnythingzzz07.entity.Project;
import com.funnythingzzz07.entity.Reel;
import com.funnythingzzz07.repository.AdminUserRepository;
import com.funnythingzzz07.repository.ChannelStatsRepository;
import com.funnythingzzz07.repository.ProjectRepository;
import com.funnythingzzz07.repository.ReelRepository;
import com.funnythingzzz07.service.WindsorSnapshotImportService;
import java.time.LocalDate;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataBootstrapRunner implements CommandLineRunner {

    private final AdminUserRepository adminRepo;
    private final ProjectRepository projectRepo;
    private final ReelRepository reelRepo;
    private final ChannelStatsRepository statsRepo;
    private final PasswordEncoder passwordEncoder;
    private final WindsorSnapshotImportService windsorImportService;
    private final String bootstrapEmail;
    private final String bootstrapPassword;

    public DataBootstrapRunner(
        AdminUserRepository adminRepo,
        ProjectRepository projectRepo,
        ReelRepository reelRepo,
        ChannelStatsRepository statsRepo,
        PasswordEncoder passwordEncoder,
        WindsorSnapshotImportService windsorImportService,
        @Value("${app.admin.bootstrap-email:}") String bootstrapEmail,
        @Value("${app.admin.bootstrap-password:}") String bootstrapPassword
    ) {
        this.adminRepo = adminRepo;
        this.projectRepo = projectRepo;
        this.reelRepo = reelRepo;
        this.statsRepo = statsRepo;
        this.passwordEncoder = passwordEncoder;
        this.windsorImportService = windsorImportService;
        this.bootstrapEmail = bootstrapEmail;
        this.bootstrapPassword = bootstrapPassword;
    }

    @Override
    public void run(String... args) {
        if (!bootstrapEmail.isBlank() && !bootstrapPassword.isBlank() && adminRepo.findByEmailIgnoreCase(bootstrapEmail).isEmpty()) {
            AdminUser admin = new AdminUser();
            admin.setEmail(bootstrapEmail.trim().toLowerCase());
            admin.setPasswordHash(passwordEncoder.encode(bootstrapPassword));
            admin.setRole("ADMIN");
            adminRepo.save(admin);
        }

        if (projectRepo.count() == 0) {
            projectRepo.saveAll(List.of(
                buildProject("mystery-bike-stories", "Mystery Bike Stories", "High-voltage Tamil AI thriller universe centered on nocturnal rides, suspense twists, and supernatural urban legends.", "Mystery Bike Stories", "/assets/covers/mystery-bike-art.png", true),
                buildProject("sheru-bhai-stories", "Sheru Bhai Stories", "Bold comedy-action AI storytelling packed with punchy Tamil humor, larger-than-life characters, and unexpected turns.", "Sheru Bhai Stories", "/assets/covers/sheru-bhai-art.png", true),
                buildProject("biryani-world", "Biryani World", "Playful food-fantasy AI episodes celebrating flavor, street-style banter, and imaginative culinary adventures.", "Biryani World", "/assets/covers/biryani-world-art.png", true),
                buildProject("love-world", "Love World", "Cinematic romance and heartfelt Tamil AI shorts exploring emotion, destiny, and vibrant visual storytelling.", "Love World", "/assets/covers/love-world-art.png", false),
                buildProject("time-machine-love-story", "Time Machine Love Story", "Sci-fi romantic saga blending time-travel twists with emotional Tamil narrative beats.", "Time Machine Love Story", "/assets/covers/time-machine-art.png", true),
                buildProject("ayyappa-ai-stories", "Ayyappa AI Stories", "Respectful devotional AI visual stories crafted with serene imagery, reverence, and cultural storytelling.", "Ayyappa AI Stories", "/assets/covers/ayyappa-art.png", false),
                buildProject("other-ai-entertainment", "Other AI Entertainment", "Standalone Tamil AI entertainment shorts, experimental visual worlds, and bonus creative episodes.", "Other AI Entertainment", "/assets/covers/other-entertainment-art.png", false)
            ));
        }

        windsorImportService.importBundledSnapshotIfEmpty();

        if (statsRepo.count() == 0) {
            ChannelStats stats = new ChannelStats();
            stats.setFollowers(8761);
            stats.setFollowersCount(8761);
            stats.setViews7d(1_100_000L);
            stats.setLast7DaysViews(1_100_000L);
            stats.setPeriodStart(LocalDate.of(2026, 12, 1));
            stats.setPeriodEnd(LocalDate.of(2026, 12, 7));
            stats.setSource("MANUAL_HISTORICAL");
            statsRepo.save(stats);
        }

        if (reelRepo.count() == 0) {
            reelRepo.saveAll(List.of(
                buildPlaceholderReel("Mystery Bike — Teaser Placeholder", "AI Thriller", "/assets/covers/mystery-bike-4x5.png", true),
                buildPlaceholderReel("Sheru Bhai — Teaser Placeholder", "AI Comedy & Action", "/assets/covers/sheru-bhai-4x5.png", true),
                buildPlaceholderReel("Biryani World — Teaser Placeholder", "AI Food Fantasy", "/assets/covers/biryani-world-4x5.png", true),
                buildPlaceholderReel("Love World — Teaser Placeholder", "AI Romance", "/assets/covers/love-world-4x5.png", false),
                buildPlaceholderReel("Time Machine Love Story — Teaser Placeholder", "AI Sci-Fi Romance", "/assets/covers/time-machine-love-story-4x5.png", true),
                buildPlaceholderReel("Ayyappa AI Stories — Teaser Placeholder", "AI Devotional", "/assets/covers/ayyappa-ai-stories-4x5.png", false)
            ));
        }
    }

    private Project buildProject(String slug, String title, String description, String category, String thumb, boolean featured) {
        Project p = new Project();
        p.setSlug(slug);
        p.setTitle(title);
        p.setDescription(description);
        p.setCategory(category);
        p.setThumbnailUrl(thumb);
        p.setPublished(true);
        p.setFeatured(featured);
        return p;
    }

    private Reel buildPlaceholderReel(String title, String category, String thumb, boolean featured) {
        Reel r = new Reel();
        r.setTitle(title);
        r.setDescription("Placeholder card awaiting supplied Reel thumbnail and official Instagram Reel URL.");
        r.setCategory(category);
        r.setThumbnailUrl(thumb);
        r.setFeatured(featured);
        return r;
    }
}
