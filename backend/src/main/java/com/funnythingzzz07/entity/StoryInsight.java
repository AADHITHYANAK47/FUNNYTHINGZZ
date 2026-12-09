package com.funnythingzzz07.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "story_insights")
public class StoryInsight {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "instagram_story_id", nullable = false, unique = true, length = 120)
    private String instagramStoryId;

    @Column(columnDefinition = "TEXT")
    private String caption;

    @Column(name = "media_type", nullable = false, length = 40)
    private String mediaType = "IMAGE";

    @Column(name = "thumbnail_storage_path", columnDefinition = "TEXT")
    private String thumbnailStoragePath;

    @Column(name = "original_thumbnail_url", columnDefinition = "TEXT")
    private String originalThumbnailUrl;

    @Column(columnDefinition = "TEXT")
    private String permalink;

    @Column(name = "published_at")
    private OffsetDateTime publishedAt;

    private Long views;
    private Long impressions;
    private Long reach;
    private Long replies;
    private Long shares;

    @Column(name = "taps_forward")
    private Long tapsForward;

    @Column(name = "taps_back")
    private Long tapsBack;

    @Column(name = "swipe_forward")
    private Long swipeForward;

    private Long exits;

    @Column(name = "link_clicks")
    private Long linkClicks;

    @Column(name = "is_expired", nullable = false)
    private boolean expired = false;

    @Column(name = "last_synced_at", nullable = false)
    private OffsetDateTime lastSyncedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();
        this.createdAt = now;
        if (this.lastSyncedAt == null) this.lastSyncedAt = now;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getInstagramStoryId() { return instagramStoryId; }
    public void setInstagramStoryId(String instagramStoryId) { this.instagramStoryId = instagramStoryId; }
    public String getCaption() { return caption; }
    public void setCaption(String caption) { this.caption = caption; }
    public String getMediaType() { return mediaType; }
    public void setMediaType(String mediaType) { this.mediaType = mediaType; }
    public String getThumbnailStoragePath() { return thumbnailStoragePath; }
    public void setThumbnailStoragePath(String thumbnailStoragePath) { this.thumbnailStoragePath = thumbnailStoragePath; }
    public String getOriginalThumbnailUrl() { return originalThumbnailUrl; }
    public void setOriginalThumbnailUrl(String originalThumbnailUrl) { this.originalThumbnailUrl = originalThumbnailUrl; }
    public String getPermalink() { return permalink; }
    public void setPermalink(String permalink) { this.permalink = permalink; }
    public OffsetDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(OffsetDateTime publishedAt) { this.publishedAt = publishedAt; }
    public Long getViews() { return views; }
    public void setViews(Long views) { this.views = views; }
    public Long getImpressions() { return impressions; }
    public void setImpressions(Long impressions) { this.impressions = impressions; }
    public Long getReach() { return reach; }
    public void setReach(Long reach) { this.reach = reach; }
    public Long getReplies() { return replies; }
    public void setReplies(Long replies) { this.replies = replies; }
    public Long getShares() { return shares; }
    public void setShares(Long shares) { this.shares = shares; }
    public Long getTapsForward() { return tapsForward; }
    public void setTapsForward(Long tapsForward) { this.tapsForward = tapsForward; }
    public Long getTapsBack() { return tapsBack; }
    public void setTapsBack(Long tapsBack) { this.tapsBack = tapsBack; }
    public Long getSwipeForward() { return swipeForward; }
    public void setSwipeForward(Long swipeForward) { this.swipeForward = swipeForward; }
    public Long getExits() { return exits; }
    public void setExits(Long exits) { this.exits = exits; }
    public Long getLinkClicks() { return linkClicks; }
    public void setLinkClicks(Long linkClicks) { this.linkClicks = linkClicks; }
    public boolean isExpired() { return expired; }
    public void setExpired(boolean expired) { this.expired = expired; }
    public OffsetDateTime getLastSyncedAt() { return lastSyncedAt; }
    public void setLastSyncedAt(OffsetDateTime lastSyncedAt) { this.lastSyncedAt = lastSyncedAt; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
