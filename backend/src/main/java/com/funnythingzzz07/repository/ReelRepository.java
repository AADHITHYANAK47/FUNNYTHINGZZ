package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.Reel;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReelRepository extends JpaRepository<Reel, UUID> {
    List<Reel> findAllByOrderByFeaturedDescPublishedAtDescCreatedAtAsc();
}
