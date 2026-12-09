package com.funnythingzzz07.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "channel_stats")
public class ChannelStats {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private Integer followers;

    @Column(name = "views_7d")
    private Long views7d;

    @Column(name = "period_start")
    private LocalDate periodStart;

    @Column(name = "period_end")
    private LocalDate periodEnd;

    @Column(name = "followers_count")
    private Integer followersCount;

    @Column(name = "total_synced_media_views")
    private Long totalSyncedMediaViews;

    @Column(name = "last_7_days_views")
    private Long last7DaysViews;

    @Column(name = "last_30_days_views")
    private Long last30DaysViews;

    @Column(name = "recorded_at", nullable = false)
    private OffsetDateTime recordedAt;

    @Column(name = "snapshot_date", unique = true)
    private LocalDate snapshotDate;

    @Column(nullable = false, length = 40)
    private String source = "MANUAL_HISTORICAL";

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        OffsetDateTime now = OffsetDateTime.now();
        this.updatedAt = now;
        if (this.recordedAt == null) {
            this.recordedAt = now;
        }
        if (this.followersCount == null && this.followers != null) {
            this.followersCount = this.followers;
        }
        if (this.followers == null && this.followersCount != null) {
            this.followers = this.followersCount;
        }
        if (this.last7DaysViews == null && this.views7d != null) {
            this.last7DaysViews = this.views7d;
        }
        if (this.views7d == null && this.last7DaysViews != null) {
            this.views7d = this.last7DaysViews;
        }
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Integer getFollowers() { return followers; }
    public void setFollowers(Integer followers) { this.followers = followers; }
    public Long getViews7d() { return views7d; }
    public void setViews7d(Long views7d) { this.views7d = views7d; }
    public LocalDate getPeriodStart() { return periodStart; }
    public void setPeriodStart(LocalDate periodStart) { this.periodStart = periodStart; }
    public LocalDate getPeriodEnd() { return periodEnd; }
    public void setPeriodEnd(LocalDate periodEnd) { this.periodEnd = periodEnd; }
    public Integer getFollowersCount() { return followersCount; }
    public void setFollowersCount(Integer followersCount) { this.followersCount = followersCount; }
    public Long getTotalSyncedMediaViews() { return totalSyncedMediaViews; }
    public void setTotalSyncedMediaViews(Long totalSyncedMediaViews) { this.totalSyncedMediaViews = totalSyncedMediaViews; }
    public Long getLast7DaysViews() { return last7DaysViews; }
    public void setLast7DaysViews(Long last7DaysViews) { this.last7DaysViews = last7DaysViews; }
    public Long getLast30DaysViews() { return last30DaysViews; }
    public void setLast30DaysViews(Long last30DaysViews) { this.last30DaysViews = last30DaysViews; }
    public OffsetDateTime getRecordedAt() { return recordedAt; }
    public void setRecordedAt(OffsetDateTime recordedAt) { this.recordedAt = recordedAt; }
    public LocalDate getSnapshotDate() { return snapshotDate; }
    public void setSnapshotDate(LocalDate snapshotDate) { this.snapshotDate = snapshotDate; }
    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
