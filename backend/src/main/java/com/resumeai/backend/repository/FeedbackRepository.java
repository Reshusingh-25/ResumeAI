package com.resumeai.backend.repository;

import com.resumeai.backend.model.Feedback;
import com.resumeai.backend.model.InterviewResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    List<Feedback> findByInterviewResult(InterviewResult interviewResult);
}
