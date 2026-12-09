package com.funnythingzzz07.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "instagram_daily_insights")
public class InstagramDailyInsight {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "insight_date", nullable = false, unique = true)
    private LocalDate insightDate;

    private Long views;
    private Long reach;
    private Long interactions;
    private Long likes;
    private Long comments;
    private Long shares;
    private Long saves;

    @Column(name = "new_followers")
    private Integer newFollowers;

    @Column(name = "followers_count")
    private Integer followersCount;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        this.updatedAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public LocalDate getInsightDate() { return insightDate; }
    public void setInsightDate(LocalDate insightDate) { this.insightDate = insightDate; }
    public Long getViews() { return views; }
    public void setViews(Long views) { this.views = views; }
    public Long getReach() { return reach; }
    public void setReach(Long reach) { this.reach = reach; }
    public Long getInteractions() { return interactions; }
    public void setInteractions(Long interactions) { this.interactions = interactions; }
    public Long getLikes() { return likes; }
    public void setLikes(Long likes) { this.likes = likes; }
    public Long getComments() { return comments; }
    public void setComments(Long comments) { this.comments = comments; }
    public Long getShares() { return shares; }
    public void setShares(Long shares) { this.shares = shares; }
    public Long getSaves() { return saves; }
    public void setSaves(Long saves) { this.saves = saves; }
    public Integer getNewFollowers() { return newFollowers; }
    public void setNewFollowers(Integer newFollowers) { this.newFollowers = newFollowers; }
    public Integer getFollowersCount() { return followersCount; }
    public void setFollowersCount(Integer followersCount) { this.followersCount = followersCount; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
