package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.VideoInsightsSnapshot;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VideoInsightsSnapshotRepository extends JpaRepository<VideoInsightsSnapshot, UUID> {
    Optional<VideoInsightsSnapshot> findByInstagramMediaIdAndSnapshotDate(String instagramMediaId, LocalDate snapshotDate);
    List<VideoInsightsSnapshot> findByInstagramMediaIdOrderBySnapshotDateAsc(String instagramMediaId);
}
