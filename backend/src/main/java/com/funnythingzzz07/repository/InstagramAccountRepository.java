package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.InstagramAccount;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InstagramAccountRepository extends JpaRepository<InstagramAccount, UUID> {
    Optional<InstagramAccount> findByIgUserId(String igUserId);
    Optional<InstagramAccount> findTopByOrderByUpdatedAtDesc();
}
