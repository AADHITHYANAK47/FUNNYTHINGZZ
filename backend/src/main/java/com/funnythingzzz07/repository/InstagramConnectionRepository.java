package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.InstagramConnection;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InstagramConnectionRepository extends JpaRepository<InstagramConnection, UUID> {
    Optional<InstagramConnection> findTopByOrderByUpdatedAtDesc();
}
