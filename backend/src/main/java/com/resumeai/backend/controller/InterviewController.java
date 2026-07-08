package com.resumeai.backend.controller;

import com.resumeai.backend.model.*;
import com.resumeai.backend.service.InterviewService;
import com.resumeai.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    private final InterviewService interviewService;
    private final UserService userService;

    public InterviewController(InterviewService interviewService, UserService userService) {
        this.interviewService = interviewService;
        this.userService = userService;
    }

    @PostMapping("/start")
    public ResponseEntity<?> startInterview(@RequestBody Map<String, String> request, Authentication authentication) {
        try {
            User user = userService.findByUsername(authentication.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            String jobRole = request.getOrDefault("jobRole", "Java Developer");
            Map<String, Object> result = interviewService.startInterview(user, jobRole);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitAnswer(@RequestBody Map<String, Object> request) {
        try {
            Long sessionId = ((Number) request.get("sessionId")).longValue();
            String question = (String) request.get("question");
            String answer = (String) request.get("answer");

            Feedback feedback = interviewService.submitAnswer(sessionId, question, answer);
            return ResponseEntity.ok(feedback);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/{sessionId}/complete")
    public ResponseEntity<?> completeInterview(@PathVariable("sessionId") Long sessionId) {
        try {
            InterviewResult result = interviewService.completeInterview(sessionId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping
    public ResponseEntity<List<InterviewResult>> getInterviews(Authentication authentication) {
        User user = userService.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(interviewService.getInterviewsByUser(user));
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<?> getInterviewDetails(@PathVariable("sessionId") Long sessionId) {
        return interviewService.getInterviewResult(sessionId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
