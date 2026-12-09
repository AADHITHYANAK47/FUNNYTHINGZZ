package com.funnythingzzz07.repository;

import com.funnythingzzz07.entity.InstagramDailyInsight;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InstagramDailyInsightRepository extends JpaRepository<InstagramDailyInsight, UUID> {
    Optional<InstagramDailyInsight> findByInsightDate(LocalDate insightDate);
    List<InstagramDailyInsight> findByInsightDateGreaterThanEqualOrderByInsightDateAsc(LocalDate fromDate);
}
