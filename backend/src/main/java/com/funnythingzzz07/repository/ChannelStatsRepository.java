package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.ChannelStats;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChannelStatsRepository extends JpaRepository<ChannelStats, UUID> {
    Optional<ChannelStats> findTopByOrderByUpdatedAtDesc();
}
