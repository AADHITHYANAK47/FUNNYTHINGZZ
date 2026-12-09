package com.funnythingzzz07.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "daily_metric_snapshots")
public class DailyMetricSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "snapshot_date", nullable = false, unique = true)
    private LocalDate snapshotDate;

    @Column(name = "total_account_views")
    private Long totalAccountViews;

    @Column(name = "total_reel_views")
    private Long totalReelViews;

    @Column(name = "total_video_views")
    private Long totalVideoViews;

    @Column(name = "total_post_views")
    private Long totalPostViews;

    @Column(name = "total_story_views")
    private Long totalStoryViews;

    @Column(name = "total_likes")
    private Long totalLikes;

    @Column(name = "total_comments")
    private Long totalComments;

    @Column(name = "total_shares")
    private Long totalShares;

    @Column(name = "total_saves")
    private Long totalSaves;

    @Column(name = "total_interactions")
    private Long totalInteractions;

    private Long reach;

    @Column(name = "accounts_reached")
    private Long accountsReached;

    @Column(name = "profile_visits")
    private Long profileVisits;

    @Column(name = "profile_activity")
    private Long profileActivity;

    @Column(name = "recorded_at", nullable = false)
    private OffsetDateTime recordedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        this.recordedAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public LocalDate getSnapshotDate() { return snapshotDate; }
    public void setSnapshotDate(LocalDate snapshotDate) { this.snapshotDate = snapshotDate; }
    public Long getTotalAccountViews() { return totalAccountViews; }
    public void setTotalAccountViews(Long totalAccountViews) { this.totalAccountViews = totalAccountViews; }
    public Long getTotalReelViews() { return totalReelViews; }
    public void setTotalReelViews(Long totalReelViews) { this.totalReelViews = totalReelViews; }
    public Long getTotalVideoViews() { return totalVideoViews; }
    public void setTotalVideoViews(Long totalVideoViews) { this.totalVideoViews = totalVideoViews; }
    public Long getTotalPostViews() { return totalPostViews; }
    public void setTotalPostViews(Long totalPostViews) { this.totalPostViews = totalPostViews; }
    public Long getTotalStoryViews() { return totalStoryViews; }
    public void setTotalStoryViews(Long totalStoryViews) { this.totalStoryViews = totalStoryViews; }
    public Long getTotalLikes() { return totalLikes; }
    public void setTotalLikes(Long totalLikes) { this.totalLikes = totalLikes; }
    public Long getTotalComments() { return totalComments; }
    public void setTotalComments(Long totalComments) { this.totalComments = totalComments; }
    public Long getTotalShares() { return totalShares; }
    public void setTotalShares(Long totalShares) { this.totalShares = totalShares; }
    public Long getTotalSaves() { return totalSaves; }
    public void setTotalSaves(Long totalSaves) { this.totalSaves = totalSaves; }
    public Long getTotalInteractions() { return totalInteractions; }
    public void setTotalInteractions(Long totalInteractions) { this.totalInteractions = totalInteractions; }
    public Long getReach() { return reach; }
    public void setReach(Long reach) { this.reach = reach; }
    public Long getAccountsReached() { return accountsReached; }
    public void setAccountsReached(Long accountsReached) { this.accountsReached = accountsReached; }
    public Long getProfileVisits() { return profileVisits; }
    public void setProfileVisits(Long profileVisits) { this.profileVisits = profileVisits; }
    public Long getProfileActivity() { return profileActivity; }
    public void setProfileActivity(Long profileActivity) { this.profileActivity = profileActivity; }
    public OffsetDateTime getRecordedAt() { return recordedAt; }
}
