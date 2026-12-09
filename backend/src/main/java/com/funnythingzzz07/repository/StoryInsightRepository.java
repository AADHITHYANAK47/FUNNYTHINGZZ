package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.StoryInsight;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StoryInsightRepository extends JpaRepository<StoryInsight, UUID> {
    Optional<StoryInsight> findByInstagramStoryId(String instagramStoryId);
    List<StoryInsight> findAllByOrderByPublishedAtDescCreatedAtDesc();
}
