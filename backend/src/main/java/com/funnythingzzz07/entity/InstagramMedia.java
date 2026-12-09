package com.funnythingzzz07.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "instagram_media")
public class InstagramMedia {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "instagram_media_id", nullable = false, unique = true, length = 120)
    private String instagramMediaId;

    @Column(columnDefinition = "TEXT")
    private String caption;

    @Column(name = "media_type", nullable = false, length = 40)
    private String mediaType = "VIDEO";

    @Column(name = "media_product_type", length = 40)
    private String mediaProductType;

    @Column(name = "thumbnail_storage_path", columnDefinition = "TEXT")
    private String thumbnailStoragePath;

    @Column(name = "original_thumbnail_url", columnDefinition = "TEXT")
    private String originalThumbnailUrl;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String permalink;

    @Column(name = "published_at")
    private OffsetDateTime publishedAt;

    @Column(name = "current_views")
    private Long currentViews;

    private Long reach;

    private Long likes;

    private Long comments;

    private Long shares;

    private Long saved;

    @Column(name = "total_interactions")
    private Long totalInteractions;

    @Column(name = "avg_watch_time_ms")
    private Long avgWatchTimeMs;

    @Column(name = "total_watch_time_ms")
    private Long totalWatchTimeMs;

    @Column(name = "skip_rate")
    private Double skipRate;

    @Column(name = "follower_reach")
    private Long followerReach;

    @Column(name = "non_follower_reach")
    private Long nonFollowerReach;

    @Column(nullable = false, length = 120)
    private String category = "Other AI Entertainment";

    @Column(nullable = false, length = 220)
    private String title;

    @Column(name = "is_featured", nullable = false)
    private boolean isFeatured = false;

    @Column(name = "is_published", nullable = false)
    private boolean isPublished = true;

    @Column(name = "last_synced_at", nullable = false)
    private OffsetDateTime lastSyncedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.lastSyncedAt == null) {
            this.lastSyncedAt = now;
        }
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getInstagramMediaId() { return instagramMediaId; }
    public void setInstagramMediaId(String instagramMediaId) { this.instagramMediaId = instagramMediaId; }
    public String getCaption() { return caption; }
    public void setCaption(String caption) { this.caption = caption; }
    public String getMediaType() { return mediaType; }
    public void setMediaType(String mediaType) { this.mediaType = mediaType; }
    public String getMediaProductType() { return mediaProductType; }
    public void setMediaProductType(String mediaProductType) { this.mediaProductType = mediaProductType; }
    public String getThumbnailStoragePath() { return thumbnailStoragePath; }
    public void setThumbnailStoragePath(String thumbnailStoragePath) { this.thumbnailStoragePath = thumbnailStoragePath; }
    public String getOriginalThumbnailUrl() { return originalThumbnailUrl; }
    public void setOriginalThumbnailUrl(String originalThumbnailUrl) { this.originalThumbnailUrl = originalThumbnailUrl; }
    public String getPermalink() { return permalink; }
    public void setPermalink(String permalink) { this.permalink = permalink; }
    public OffsetDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(OffsetDateTime publishedAt) { this.publishedAt = publishedAt; }
    public Long getCurrentViews() { return currentViews; }
    public void setCurrentViews(Long currentViews) { this.currentViews = currentViews; }
    public Long getReach() { return reach; }
    public void setReach(Long reach) { this.reach = reach; }
    public Long getLikes() { return likes; }
    public void setLikes(Long likes) { this.likes = likes; }
    public Long getComments() { return comments; }
    public void setComments(Long comments) { this.comments = comments; }
    public Long getShares() { return shares; }
    public void setShares(Long shares) { this.shares = shares; }
    public Long getSaved() { return saved; }
    public void setSaved(Long saved) { this.saved = saved; }
    public Long getTotalInteractions() { return totalInteractions; }
    public void setTotalInteractions(Long totalInteractions) { this.totalInteractions = totalInteractions; }
    public Long getAvgWatchTimeMs() { return avgWatchTimeMs; }
    public void setAvgWatchTimeMs(Long avgWatchTimeMs) { this.avgWatchTimeMs = avgWatchTimeMs; }
    public Long getTotalWatchTimeMs() { return totalWatchTimeMs; }
    public void setTotalWatchTimeMs(Long totalWatchTimeMs) { this.totalWatchTimeMs = totalWatchTimeMs; }
    public Double getSkipRate() { return skipRate; }
    public void setSkipRate(Double skipRate) { this.skipRate = skipRate; }
    public Long getFollowerReach() { return followerReach; }
    public void setFollowerReach(Long followerReach) { this.followerReach = followerReach; }
    public Long getNonFollowerReach() { return nonFollowerReach; }
    public void setNonFollowerReach(Long nonFollowerReach) { this.nonFollowerReach = nonFollowerReach; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public boolean isFeatured() { return isFeatured; }
    public void setFeatured(boolean featured) { isFeatured = featured; }
    public boolean isPublished() { return isPublished; }
    public void setPublished(boolean published) { isPublished = published; }
    public OffsetDateTime getLastSyncedAt() { return lastSyncedAt; }
    public void setLastSyncedAt(OffsetDateTime lastSyncedAt) { this.lastSyncedAt = lastSyncedAt; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
