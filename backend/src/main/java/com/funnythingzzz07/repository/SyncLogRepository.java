package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.SyncLog;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SyncLogRepository extends JpaRepository<SyncLog, UUID> {
    List<SyncLog> findTop20ByOrderByStartedAtDesc();
    Optional<SyncLog> findTopByOrderByStartedAtDesc();
    Optional<SyncLog> findTopByStatusOrderByCompletedAtDesc(String status);
}
