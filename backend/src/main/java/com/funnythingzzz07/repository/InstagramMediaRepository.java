package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.InstagramMedia;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InstagramMediaRepository extends JpaRepository<InstagramMedia, UUID> {
    Optional<InstagramMedia> findByInstagramMediaId(String instagramMediaId);
    List<InstagramMedia> findByIsPublishedTrueOrderByPublishedAtDescCreatedAtDesc();
    List<InstagramMedia> findAllByOrderByPublishedAtDescCreatedAtDesc();
}
