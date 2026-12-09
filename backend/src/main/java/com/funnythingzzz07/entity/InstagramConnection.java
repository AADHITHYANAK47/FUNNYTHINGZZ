package com.funnythingzzz07.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "instagram_connections")
public class InstagramConnection {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "ig_user_id", nullable = false, length = 120)
    private String igUserId;

    @Column(name = "ig_username", length = 120)
    private String igUsername;

    @Column(name = "page_id", length = 120)
    private String pageId;

    @Column(name = "page_name", length = 200)
    private String pageName;

    @Column(name = "access_token", nullable = false, columnDefinition = "TEXT")
    private String accessToken;

    @Column(name = "meta_app_id", length = 120)
    private String metaAppId;

    @Column(name = "meta_app_secret", columnDefinition = "TEXT")
    private String metaAppSecret;

    @Column(name = "token_expires_at")
    private OffsetDateTime tokenExpiresAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        this.updatedAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getIgUserId() { return igUserId; }
    public void setIgUserId(String igUserId) { this.igUserId = igUserId; }
    public String getIgUsername() { return igUsername; }
    public void setIgUsername(String igUsername) { this.igUsername = igUsername; }
    public String getPageId() { return pageId; }
    public void setPageId(String pageId) { this.pageId = pageId; }
    public String getPageName() { return pageName; }
    public void setPageName(String pageName) { this.pageName = pageName; }
    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public String getMetaAppId() { return metaAppId; }
    public void setMetaAppId(String metaAppId) { this.metaAppId = metaAppId; }
    public String getMetaAppSecret() { return metaAppSecret; }
    public void setMetaAppSecret(String metaAppSecret) { this.metaAppSecret = metaAppSecret; }
    public OffsetDateTime getTokenExpiresAt() { return tokenExpiresAt; }
    public void setTokenExpiresAt(OffsetDateTime tokenExpiresAt) { this.tokenExpiresAt = tokenExpiresAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
