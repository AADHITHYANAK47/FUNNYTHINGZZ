package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.ReelInsightsSnapshot;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReelInsightsSnapshotRepository extends JpaRepository<ReelInsightsSnapshot, UUID> {
    Optional<ReelInsightsSnapshot> findByInstagramMediaIdAndSnapshotDate(String instagramMediaId, LocalDate snapshotDate);
    List<ReelInsightsSnapshot> findByInstagramMediaIdOrderBySnapshotDateAsc(String instagramMediaId);
}
