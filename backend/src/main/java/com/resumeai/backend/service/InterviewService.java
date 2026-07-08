package com.resumeai.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumeai.backend.model.*;
import com.resumeai.backend.repository.FeedbackRepository;
import com.resumeai.backend.repository.InterviewResultRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class InterviewService {

    private final InterviewResultRepository interviewResultRepository;
    private final FeedbackRepository feedbackRepository;
    private final ResumeService resumeService;
    private final RestTemplate restTemplate;
    private final String pythonAiUrl = "http://localhost:8000";

    public InterviewService(InterviewResultRepository interviewResultRepository, 
                            FeedbackRepository feedbackRepository, 
                            ResumeService resumeService) {
        this.interviewResultRepository = interviewResultRepository;
        this.feedbackRepository = feedbackRepository;
        this.resumeService = resumeService;
        this.restTemplate = new RestTemplate();
    }

    public Map<String, Object> startInterview(User user, String jobRole) {
        try {
            // Get user's latest resume if exists
            Optional<Resume> latestResume = resumeService.getLatestResumeByUser(user);
            String skills = latestResume.map(Resume::getParsedSkills).orElse("");

            Map<String, String> request = new HashMap<>();
            request.put("role", jobRole);
            request.put("skills", skills);

            // Call Python service to generate questions
            ResponseEntity<String> responseEntity = restTemplate.postForEntity(
                    pythonAiUrl + "/generate-questions", request, String.class);

            ObjectMapper objectMapper = new ObjectMapper();
            Map<String, Object> result = objectMapper.readValue(responseEntity.getBody(), Map.class);
            List<String> questions = (List<String>) result.get("questions");

            // Initialize Interview Session
            InterviewResult session = new InterviewResult();
            session.setUser(user);
            session.setJobRole(jobRole);
            session.setOverallScore(0);
            session.setOverallFeedback("Interview In Progress");
            session.setInterviewDate(LocalDateTime.now());
            session = interviewResultRepository.save(session);

            Map<String, Object> response = new HashMap<>();
            response.put("sessionId", session.getId());
            response.put("questions", questions);
            return response;

        } catch (Exception e) {
            throw new RuntimeException("Failed to start interview: " + e.getMessage(), e);
        }
    }

    public Feedback submitAnswer(Long sessionId, String question, String answer) {
        try {
            InterviewResult session = interviewResultRepository.findById(sessionId)
                    .orElseThrow(() -> new RuntimeException("Session not found"));

            Map<String, String> request = new HashMap<>();
            request.put("role", session.getJobRole());
            request.put("question", question);
            request.put("answer", answer);

            // Call Python service to evaluate the answer
            ResponseEntity<String> responseEntity = restTemplate.postForEntity(
                    pythonAiUrl + "/evaluate-answer", request, String.class);

            ObjectMapper objectMapper = new ObjectMapper();
            Map<String, Object> result = objectMapper.readValue(responseEntity.getBody(), Map.class);

            int score = ((Number) result.getOrDefault("score", 0)).intValue();
            String feedbackText = (String) result.getOrDefault("feedback", "");

            Feedback feedback = new Feedback(session, question, answer, score, feedbackText);
            return feedbackRepository.save(feedback);

        } catch (Exception e) {
            throw new RuntimeException("Failed to submit answer: " + e.getMessage(), e);
        }
    }

    public InterviewResult completeInterview(Long sessionId) {
        try {
            InterviewResult session = interviewResultRepository.findById(sessionId)
                    .orElseThrow(() -> new RuntimeException("Session not found"));

            List<Feedback> feedbacks = feedbackRepository.findByInterviewResult(session);
            if (feedbacks.isEmpty()) {
                session.setOverallScore(0);
                session.setOverallFeedback("No answers provided.");
                return interviewResultRepository.save(session);
            }

            int totalScore = 0;
            StringBuilder overallFeedbackBuilder = new StringBuilder();
            overallFeedbackBuilder.append("Overall Performance Analysis:\n");

            for (Feedback fb : feedbacks) {
                totalScore += fb.getScore();
                overallFeedbackBuilder.append("- Question: ").append(fb.getQuestionText()).append("\n");
                overallFeedbackBuilder.append("  Score: ").append(fb.getScore()).append("/100\n");
                overallFeedbackBuilder.append("  Feedback: ").append(fb.getFeedbackText()).append("\n\n");
            }

            int averageScore = totalScore / feedbacks.size();
            session.setOverallScore(averageScore);

            if (averageScore >= 80) {
                overallFeedbackBuilder.append("Excellent performance! You demonstrate strong technical knowledge and communication skills relevant to the role.");
            } else if (averageScore >= 60) {
                overallFeedbackBuilder.append("Good effort. You have a solid baseline, but there is room for improvement in detailed concepts and clarity.");
            } else {
                overallFeedbackBuilder.append("Needs improvement. We recommend reviewing core concepts for the selected role and practicing answers more thoroughly.");
            }

            session.setOverallFeedback(overallFeedbackBuilder.toString());
            return interviewResultRepository.save(session);

        } catch (Exception e) {
            throw new RuntimeException("Failed to complete interview: " + e.getMessage(), e);
        }
    }

    public List<InterviewResult> getInterviewsByUser(User user) {
        return interviewResultRepository.findByUserOrderByInterviewDateDesc(user);
    }

    public Optional<InterviewResult> getInterviewResult(Long id) {
        return interviewResultRepository.findById(id);
    }
}
