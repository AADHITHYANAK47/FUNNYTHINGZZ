package com.funnythingzzz07.controller;

import com.funnythingzzz07.dto.ApiDtos.*;
import com.funnythingzzz07.service.AnalyticsService;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/overview")
    public CompleteAccountOverviewResponse overview(
        @RequestParam(defaultValue = "30d") String preset,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return analyticsService.getCompleteOverview(preset, from, to);
    }

    @GetMapping("/media")
    public List<InstagramMediaResponse> mediaAnalytics(
        @RequestParam(defaultValue = "ALL") String type,
        @RequestParam(defaultValue = "newest") String sort,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
        @RequestParam(required = false) String category
    ) {
        return analyticsService.queryMediaAnalytics(type, sort, q, from, to, category);
    }

    @GetMapping("/media/{id}")
    public MediaDetailResponse mediaDetail(@PathVariable UUID id) {
        return analyticsService.getMediaDetail(id);
    }

    @GetMapping("/stories")
    public List<StoryInsightDto> stories() {
        return analyticsService.listStories();
    }

    @GetMapping("/posting-times")
    public PostingTimeAnalysisResponse postingTimes(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return analyticsService.getPostingTimeAnalysis(from, to);
    }

    @GetMapping("/leaderboards")
    public LeaderboardsResponse leaderboards() {
        return analyticsService.getLeaderboards();
    }
}
