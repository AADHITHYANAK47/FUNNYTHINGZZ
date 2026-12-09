package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.PostInsightsSnapshot;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PostInsightsSnapshotRepository extends JpaRepository<PostInsightsSnapshot, UUID> {
    Optional<PostInsightsSnapshot> findByInstagramMediaIdAndSnapshotDate(String instagramMediaId, LocalDate snapshotDate);
    List<PostInsightsSnapshot> findByInstagramMediaIdOrderBySnapshotDateAsc(String instagramMediaId);
}
