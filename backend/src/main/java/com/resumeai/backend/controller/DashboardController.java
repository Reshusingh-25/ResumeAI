package com.resumeai.backend.controller;

import com.resumeai.backend.model.*;
import com.resumeai.backend.service.InterviewService;
import com.resumeai.backend.service.ResumeService;
import com.resumeai.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final ResumeService resumeService;
    private final InterviewService interviewService;
    private final UserService userService;

    public DashboardController(ResumeService resumeService, InterviewService interviewService, UserService userService) {
        this.resumeService = resumeService;
        this.interviewService = interviewService;
        this.userService = userService;
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getDashboardStats(Authentication authentication) {
        User user = userService.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Resume> resumes = resumeService.getResumesByUser(user);
        List<InterviewResult> interviews = interviewService.getInterviewsByUser(user);

        int latestResumeScore = 0;
        String latestSkills = "";
        if (!resumes.isEmpty()) {
            latestResumeScore = resumes.get(0).getAtsScore();
            latestSkills = resumes.get(0).getParsedSkills();
        }

        int totalInterviews = interviews.size();
        int averageInterviewScore = 0;
        if (totalInterviews > 0) {
            int totalScore = 0;
            for (InterviewResult ir : interviews) {
                totalScore += ir.getOverallScore();
            }
            averageInterviewScore = totalScore / totalInterviews;
        }

        // Skill recommendation engine
        List<String> recommendedSkills = new ArrayList<>();
        String skillsLower = latestSkills.toLowerCase();
        if (!skillsLower.isEmpty()) {
            if (skillsLower.contains("java")) {
                if (!skillsLower.contains("spring")) recommendedSkills.add("Spring Boot");
                if (!skillsLower.contains("hibernate") && !skillsLower.contains("jpa")) recommendedSkills.add("Hibernate JPA");
                if (!skillsLower.contains("docker")) recommendedSkills.add("Docker");
                if (!skillsLower.contains("microservices")) recommendedSkills.add("Microservices");
            }
            if (skillsLower.contains("python") || skillsLower.contains("machine learning") || skillsLower.contains("ai")) {
                if (!skillsLower.contains("pytorch") && !skillsLower.contains("tensorflow")) recommendedSkills.add("PyTorch");
                if (!skillsLower.contains("fastapi") && !skillsLower.contains("flask")) recommendedSkills.add("FastAPI");
                if (!skillsLower.contains("pandas")) recommendedSkills.add("Pandas/NumPy");
                if (!skillsLower.contains("transformer")) recommendedSkills.add("Hugging Face Transformers");
            }
            if (skillsLower.contains("javascript") || skillsLower.contains("react") || skillsLower.contains("html")) {
                if (!skillsLower.contains("typescript")) recommendedSkills.add("TypeScript");
                if (!skillsLower.contains("next")) recommendedSkills.add("Next.js");
                if (!skillsLower.contains("tailwind")) recommendedSkills.add("TailwindCSS");
                if (!skillsLower.contains("redux")) recommendedSkills.add("Redux Toolkit");
            }
        }
        if (recommendedSkills.isEmpty()) {
            recommendedSkills.addAll(Arrays.asList("Git & GitHub", "SQL (MySQL/PostgreSQL)", "REST APIs", "Data Structures & Algorithms"));
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("latestResumeScore", latestResumeScore);
        stats.put("totalResumes", resumes.size());
        stats.put("totalInterviews", totalInterviews);
        stats.put("averageInterviewScore", averageInterviewScore);
        stats.put("recentInterviews", interviews.size() > 5 ? interviews.subList(0, 5) : interviews);
        stats.put("recommendedSkills", recommendedSkills);

        return ResponseEntity.ok(stats);
    }
}
