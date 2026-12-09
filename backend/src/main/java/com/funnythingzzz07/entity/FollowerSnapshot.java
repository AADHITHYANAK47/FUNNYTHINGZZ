package com.funnythingzzz07.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "follower_snapshots")
public class FollowerSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "snapshot_date", nullable = false, unique = true)
    private LocalDate snapshotDate;

    @Column(name = "followers_count")
    private Integer followersCount;

    @Column(name = "follows_count")
    private Integer followsCount;

    @Column(name = "new_followers")
    private Integer newFollowers;

    @Column(name = "media_count")
    private Integer mediaCount;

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
    public Integer getFollowersCount() { return followersCount; }
    public void setFollowersCount(Integer followersCount) { this.followersCount = followersCount; }
    public Integer getFollowsCount() { return followsCount; }
    public void setFollowsCount(Integer followsCount) { this.followsCount = followsCount; }
    public Integer getNewFollowers() { return newFollowers; }
    public void setNewFollowers(Integer newFollowers) { this.newFollowers = newFollowers; }
    public Integer getMediaCount() { return mediaCount; }
    public void setMediaCount(Integer mediaCount) { this.mediaCount = mediaCount; }
    public OffsetDateTime getRecordedAt() { return recordedAt; }
}
