package com.resumeai.backend.repository;

import com.resumeai.backend.model.InterviewResult;
import com.resumeai.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InterviewResultRepository extends JpaRepository<InterviewResult, Long> {
    List<InterviewResult> findByUserOrderByInterviewDateDesc(User user);
}
