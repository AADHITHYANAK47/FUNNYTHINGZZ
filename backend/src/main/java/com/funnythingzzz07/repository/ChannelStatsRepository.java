package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.ChannelStats;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChannelStatsRepository extends JpaRepository<ChannelStats, UUID> {
    Optional<ChannelStats> findTopByOrderByUpdatedAtDesc();
    Optional<ChannelStats> findTopBySourceOrderByRecordedAtDesc(String source);
    Optional<ChannelStats> findBySnapshotDate(LocalDate snapshotDate);
    List<ChannelStats> findBySnapshotDateIsNotNullOrderBySnapshotDateAsc();
    List<ChannelStats> findBySourceAndSnapshotDateIsNotNullOrderBySnapshotDateAsc(String source);
}
