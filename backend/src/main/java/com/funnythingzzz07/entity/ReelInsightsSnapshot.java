package com.funnythingzzz07.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "reel_insights_snapshots",
    uniqueConstraints = @UniqueConstraint(columnNames = {"instagram_media_id", "snapshot_date"}))
public class ReelInsightsSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "media_id")
    private UUID mediaId;

    @Column(name = "instagram_media_id", nullable = false, length = 120)
    private String instagramMediaId;

    private Long views;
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

    @Column(name = "follower_reach")
    private Long followerReach;

    @Column(name = "non_follower_reach")
    private Long nonFollowerReach;

    @Column(name = "snapshot_date", nullable = false)
    private LocalDate snapshotDate;

    @Column(name = "captured_at", nullable = false)
    private OffsetDateTime capturedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        this.capturedAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getMediaId() { return mediaId; }
    public void setMediaId(UUID mediaId) { this.mediaId = mediaId; }
    public String getInstagramMediaId() { return instagramMediaId; }
    public void setInstagramMediaId(String instagramMediaId) { this.instagramMediaId = instagramMediaId; }
    public Long getViews() { return views; }
    public void setViews(Long views) { this.views = views; }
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
    public Long getFollowerReach() { return followerReach; }
    public void setFollowerReach(Long followerReach) { this.followerReach = followerReach; }
    public Long getNonFollowerReach() { return nonFollowerReach; }
    public void setNonFollowerReach(Long nonFollowerReach) { this.nonFollowerReach = nonFollowerReach; }
    public LocalDate getSnapshotDate() { return snapshotDate; }
    public void setSnapshotDate(LocalDate snapshotDate) { this.snapshotDate = snapshotDate; }
    public OffsetDateTime getCapturedAt() { return capturedAt; }
}
