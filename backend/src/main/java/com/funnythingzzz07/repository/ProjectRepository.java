package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.Project;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, UUID> {
    List<Project> findByPublishedTrueOrderByFeaturedDescCreatedAtAsc();
    List<Project> findAllByOrderByCreatedAtAsc();
    Optional<Project> findBySlug(String slug);
}
