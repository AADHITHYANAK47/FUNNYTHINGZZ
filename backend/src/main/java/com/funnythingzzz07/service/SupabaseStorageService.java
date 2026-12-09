package com.funnythingzzz07.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class SupabaseStorageService {

    private static final Logger log = LoggerFactory.getLogger(SupabaseStorageService.class);

    private final String supabaseUrl;
    private final String serviceRoleKey;
    private final String bucket;
    private final RestClient restClient;

    public SupabaseStorageService(
        @Value("${app.supabase.url:}") String supabaseUrl,
        @Value("${app.supabase.service-role-key:}") String serviceRoleKey,
        @Value("${app.supabase.storage-bucket:instagram-covers}") String bucket
    ) {
        this.supabaseUrl = supabaseUrl != null ? supabaseUrl.replaceAll("/+$", "") : "";
        this.serviceRoleKey = serviceRoleKey != null ? serviceRoleKey.trim() : "";
        this.bucket = (bucket != null && !bucket.isBlank()) ? bucket.trim() : "instagram-covers";
        this.restClient = RestClient.builder()
            .requestFactory(new SimpleClientHttpRequestFactory())
            .build();
    }

    public boolean isConfigured() {
        return !supabaseUrl.isBlank() && !serviceRoleKey.isBlank();
    }

    /**
     * Downloads an Instagram thumbnail and caches it inside Supabase Storage
     * so the site does not depend permanently on expiring Instagram CDN URLs.
     *
     * @return Object storage path (e.g. "reels/12345.jpg") when uploaded, or null if skipped/unavailable.
     */
    public String cacheThumbnail(String instagramMediaId, String sourceUrl) {
        if (!isConfigured() || sourceUrl == null || sourceUrl.isBlank()) {
            return null;
        }
        if (!sourceUrl.startsWith("http://") && !sourceUrl.startsWith("https://")) {
            return null;
        }

        try {
            byte[] imageBytes = restClient.get()
                .uri(sourceUrl)
                .retrieve()
                .body(byte[].class);
            if (imageBytes == null || imageBytes.length == 0) {
                return null;
            }

            String safeId = instagramMediaId.replaceAll("[^a-zA-Z0-9_-]", "_");
            String objectPath = "reels/" + safeId + ".jpg";
            String uploadUrl = supabaseUrl + "/storage/v1/object/" + bucket + "/" + objectPath;

            restClient.post()
                .uri(uploadUrl)
                .header("Authorization", "Bearer " + serviceRoleKey)
                .header("apikey", serviceRoleKey)
                .header("x-upsert", "true")
                .contentType(MediaType.IMAGE_JPEG)
                .body(imageBytes)
                .retrieve()
                .toBodilessEntity();

            return objectPath;
        } catch (Exception ex) {
            log.warn("Could not cache thumbnail for media {} to Supabase Storage: {}", instagramMediaId, ex.getMessage());
            return null;
        }
    }

    public String resolvePublicUrl(String storagePath, String fallbackOriginalUrl) {
        if (storagePath != null && !storagePath.isBlank()) {
            if (storagePath.startsWith("http://") || storagePath.startsWith("https://") || storagePath.startsWith("/")) {
                return storagePath;
            }
            if (isConfigured()) {
                return supabaseUrl + "/storage/v1/object/public/" + bucket + "/" + storagePath;
            }
        }
        return fallbackOriginalUrl;
    }
}
