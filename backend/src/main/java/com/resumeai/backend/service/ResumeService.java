package com.resumeai.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.resumeai.backend.model.Resume;
import com.resumeai.backend.model.User;
import com.resumeai.backend.repository.ResumeRepository;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final RestTemplate restTemplate;
    private final String pythonAiUrl = "http://localhost:8000";

    public ResumeService(ResumeRepository resumeRepository) {
        this.resumeRepository = resumeRepository;
        this.restTemplate = new RestTemplate();
    }

    public Resume uploadAndAnalyzeResume(MultipartFile file, User user) {
        try {
            // Prepare request to Python AI service
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            ByteArrayResource resource = new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename();
                }
            };
            body.add("file", resource);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            
            // Post to Python service
            ResponseEntity<String> responseEntity = restTemplate.postForEntity(
                    pythonAiUrl + "/parse-resume", requestEntity, String.class);

            // Parse response JSON
            ObjectMapper objectMapper = new ObjectMapper();
            Map<String, Object> result = objectMapper.readValue(responseEntity.getBody(), Map.class);

            Resume resume = new Resume();
            resume.setUser(user);
            resume.setFileName(file.getOriginalFilename());
            resume.setUploadDate(LocalDateTime.now());

            resume.setParsedName((String) result.getOrDefault("name", ""));
            resume.setParsedEmail((String) result.getOrDefault("email", ""));
            resume.setParsedPhone((String) result.getOrDefault("phone", ""));

            // Convert lists/maps to String representation
            resume.setParsedSkills(objectToString(result.get("skills")));
            resume.setParsedEducation(objectToString(result.get("education")));
            resume.setParsedExperience(objectToString(result.get("experience")));

            // ATS details
            resume.setAtsScore(((Number) result.getOrDefault("ats_score", 0)).intValue());
            resume.setMissingKeywords(objectToString(result.get("missing_keywords")));
            resume.setImprovementSuggestions(objectToString(result.get("suggestions")));
            resume.setGrammarAnalysis((String) result.getOrDefault("grammar_analysis", "No grammar errors detected."));

            return resumeRepository.save(resume);

        } catch (Exception e) {
            throw new RuntimeException("Failed to analyze resume: " + e.getMessage(), e);
        }
    }

    public List<Resume> getResumesByUser(User user) {
        return resumeRepository.findByUserOrderByUploadDateDesc(user);
    }

    public Optional<Resume> getLatestResumeByUser(User user) {
        return resumeRepository.findFirstByUserOrderByUploadDateDesc(user);
    }

    private String objectToString(Object obj) {
        if (obj == null) {
            return "";
        }
        if (obj instanceof List) {
            return String.join(", ", (List<String>) obj);
        }
        return obj.toString();
    }
}
