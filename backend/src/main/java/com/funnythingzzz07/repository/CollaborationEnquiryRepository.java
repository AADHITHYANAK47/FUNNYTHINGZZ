package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.CollaborationEnquiry;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CollaborationEnquiryRepository extends JpaRepository<CollaborationEnquiry, UUID> {
    List<CollaborationEnquiry> findAllByOrderByCreatedAtDesc();
}
