package com.funnythingzzz07.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public final class ApiDtos {

    private ApiDtos() {}

    public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password
    ) {}

    public record LoginResponse(
        String token,
        String email,
        String role
    ) {}

    public record EnquiryRequest(
        @NotBlank @Size(max = 160) String brandName,
        @NotBlank @Size(max = 160) String contactName,
        @NotBlank @Email @Size(max = 200) String businessEmail,
        @Size(max = 255) String websiteOrInstagram,
        @NotBlank @Size(max = 100) String collaborationType,
        @Size(max = 100) String budget,
        @NotBlank @Size(min = 10, max = 3000) String message,
        @Size(max = 120) String companyWebsiteTrap
    ) {}

    public record EnquirySubmittedResponse(
        UUID id,
        String status,
        OffsetDateTime createdAt,
        String confirmation
    ) {}

    public record EnquiryStatusUpdateRequest(
        @NotBlank @Pattern(regexp = "NEW|REVIEWED|REPLIED|ARCHIVED") String status
    ) {}

    public record ProjectUpsertRequest(
        @NotBlank @Pattern(regexp = "^[a-z0-9-]+$") @Size(max = 120) String slug,
        @NotBlank @Size(max = 180) String title,
        @NotBlank @Size(max = 2000) String description,
        @NotBlank @Size(max = 80) String category,
        @NotBlank String thumbnailUrl,
        @Size(max = 500) String instagramUrl,
        boolean published,
        boolean featured
    ) {}

    public record ReelUpsertRequest(
        @NotBlank @Size(max = 180) String title,
        @NotBlank @Size(max = 2000) String description,
        @NotBlank @Size(max = 80) String category,
        @NotBlank String thumbnailUrl,
        @Size(max = 500) String instagramUrl,
        @Min(0) Long views,
        OffsetDateTime publishedAt,
        boolean featured
    ) {}

    public record ChannelStatsUpsertRequest(
        @NotNull @Min(0) Integer followers,
        @NotNull @Min(0) Long views7d,
        @NotNull LocalDate periodStart,
        @NotNull LocalDate periodEnd
    ) {}
}
