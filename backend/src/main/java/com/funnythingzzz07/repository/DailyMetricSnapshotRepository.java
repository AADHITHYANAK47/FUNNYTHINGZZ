package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.DailyMetricSnapshot;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DailyMetricSnapshotRepository extends JpaRepository<DailyMetricSnapshot, UUID> {
    Optional<DailyMetricSnapshot> findBySnapshotDate(LocalDate snapshotDate);
    List<DailyMetricSnapshot> findAllByOrderBySnapshotDateAsc();
    Optional<DailyMetricSnapshot> findTopByOrderBySnapshotDateDesc();
}
