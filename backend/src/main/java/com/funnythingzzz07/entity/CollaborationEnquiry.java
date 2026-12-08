package com.funnythingzzz07.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "collaboration_enquiries")
public class CollaborationEnquiry {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "brand_name", nullable = false, length = 160)
    private String brandName;

    @Column(name = "contact_name", nullable = false, length = 160)
    private String contactName;

    @Column(name = "business_email", nullable = false, length = 200)
    private String businessEmail;

    @Column(name = "website_or_instagram", length = 255)
    private String websiteOrInstagram;

    @Column(name = "collaboration_type", nullable = false, length = 100)
    private String collaborationType;

    @Column(length = 100)
    private String budget;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(nullable = false, length = 40)
    private String status = "NEW";

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    void onCreate() {
        this.createdAt = OffsetDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getBrandName() { return brandName; }
    public void setBrandName(String brandName) { this.brandName = brandName; }
    public String getContactName() { return contactName; }
    public void setContactName(String contactName) { this.contactName = contactName; }
    public String getBusinessEmail() { return businessEmail; }
    public void setBusinessEmail(String businessEmail) { this.businessEmail = businessEmail; }
    public String getWebsiteOrInstagram() { return websiteOrInstagram; }
    public void setWebsiteOrInstagram(String websiteOrInstagram) { this.websiteOrInstagram = websiteOrInstagram; }
    public String getCollaborationType() { return collaborationType; }
    public void setCollaborationType(String collaborationType) { this.collaborationType = collaborationType; }
    public String getBudget() { return budget; }
    public void setBudget(String budget) { this.budget = budget; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
