package com.funnythingzzz07.service;

import com.funnythingzzz07.dto.ApiDtos.StoryCollectionInfo;
import java.util.List;
import java.util.Locale;

public final class StoryCategorizer {

    public static final String MYSTERY_BIKE = "Mystery Bike Stories";
    public static final String SHERU_BHAI = "Sheru Bhai Stories";
    public static final String BIRYANI_WORLD = "Biryani World";
    public static final String LOVE_WORLD = "Love World";
    public static final String TIME_MACHINE = "Time Machine Love Story";
    public static final String AYYAPPA = "Ayyappa AI Stories";
    public static final String OTHER = "Other AI Entertainment";

    public record CollectionMeta(String slug, String name, String filterLabel, String description) {}

    public static final List<CollectionMeta> COLLECTIONS = List.of(
        new CollectionMeta("mystery-bike-stories", MYSTERY_BIKE, "Mystery Bike",
            "High-voltage Tamil AI thriller universe centered on nocturnal rides, suspense twists, and supernatural urban legends."),
        new CollectionMeta("sheru-bhai-stories", SHERU_BHAI, "Sheru Bhai",
            "Bold comedy-action AI storytelling packed with punchy Tamil humor, larger-than-life characters, and unexpected turns."),
        new CollectionMeta("biryani-world", BIRYANI_WORLD, "Biryani World",
            "Playful food-fantasy AI episodes celebrating flavor, street-style banter, and imaginative culinary adventures."),
        new CollectionMeta("love-world", LOVE_WORLD, "Love World",
            "Cinematic romance and heartfelt Tamil AI shorts exploring emotion, destiny, and vibrant visual storytelling."),
        new CollectionMeta("time-machine-love-story", TIME_MACHINE, "Time Machine",
            "Sci-fi romantic saga blending time-travel twists with emotional Tamil narrative beats."),
        new CollectionMeta("ayyappa-ai-stories", AYYAPPA, "Ayyappa",
            "Respectful devotional AI visual stories crafted with serene imagery, reverence, and cultural storytelling."),
        new CollectionMeta("other-ai-entertainment", OTHER, "Other",
            "Standalone Tamil AI entertainment shorts, experiments, and bonus creative episodes.")
    );

    private StoryCategorizer() {}

    public static String categorizeFromCaption(String caption) {
        if (caption == null || caption.isBlank()) {
            return OTHER;
        }
        String text = caption.toLowerCase(Locale.ROOT);
        if (text.contains("time machine") || text.contains("timemachine")) {
            return TIME_MACHINE;
        }
        if (text.contains("mystery bike") || text.contains("mysterybike") || text.contains("ghost bike")) {
            return MYSTERY_BIKE;
        }
        if (text.contains("sheru bhai") || text.contains("sherubhai") || text.contains("sheru")) {
            return SHERU_BHAI;
        }
        if (text.contains("biryani") || text.contains("biriyani")) {
            return BIRYANI_WORLD;
        }
        if (text.contains("ayyappa") || text.contains("ayyappan") || text.contains("sabarimala")) {
            return AYYAPPA;
        }
        if (text.contains("love world") || text.contains("loveworld") || text.contains("love story")) {
            return LOVE_WORLD;
        }
        return OTHER;
    }

    public static boolean isLikelySponsoredOrUnrelated(String caption) {
        if (caption == null || caption.isBlank()) {
            return false;
        }
        String text = caption.toLowerCase(Locale.ROOT);
        return text.contains("#ad")
            || text.contains("#sponsored")
            || text.contains("paid partnership")
            || text.contains("#collab")
            || text.contains("#promotion");
    }

    public static String extractTitle(String caption, String fallbackId) {
        if (caption == null || caption.isBlank()) {
            return "AI Reel " + (fallbackId != null ? fallbackId : "");
        }
        String firstLine = caption.lines()
            .map(String::trim)
            .filter(line -> !line.isEmpty())
            .findFirst()
            .orElse("");
        String cleaned = firstLine.replaceAll("#\\S+", "").replaceAll("\\s+", " ").trim();
        if (cleaned.isEmpty()) {
            cleaned = firstLine.replace("#", "").trim();
        }
        if (cleaned.length() > 90) {
            return cleaned.substring(0, 87).trim() + "...";
        }
        return cleaned.isEmpty() ? "AI Reel" : cleaned;
    }

    public static String normalizeCategory(String category) {
        if (category == null || category.isBlank()) {
            return OTHER;
        }
        String trimmed = category.trim();
        return COLLECTIONS.stream()
            .map(CollectionMeta::name)
            .filter(name -> name.equalsIgnoreCase(trimmed))
            .findFirst()
            .orElse(trimmed);
    }

    public static StoryCollectionInfo toInfo(CollectionMeta meta, long count) {
        return new StoryCollectionInfo(meta.slug(), meta.name(), meta.filterLabel(), meta.description(), count);
    }
}
