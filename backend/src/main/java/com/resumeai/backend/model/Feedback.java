package com.resumeai.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "feedbacks")
public class Feedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "interview_result_id", nullable = false)
    @JsonIgnore
    private InterviewResult interviewResult;

    @Column(length = 1000, nullable = false)
    private String questionText;

    @Column(length = 2000)
    private String userAnswer;

    private int score; // 0-100 score for this specific answer

    @Column(length = 2000)
    private String feedbackText;

    public Feedback() {}

    public Feedback(InterviewResult interviewResult, String questionText, String userAnswer, int score, String feedbackText) {
        this.interviewResult = interviewResult;
        this.questionText = questionText;
        this.userAnswer = userAnswer;
        this.score = score;
        this.feedbackText = feedbackText;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public InterviewResult getInterviewResult() {
        return interviewResult;
    }

    public void setInterviewResult(InterviewResult interviewResult) {
        this.interviewResult = interviewResult;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public String getUserAnswer() {
        return userAnswer;
    }

    public void setUserAnswer(String userAnswer) {
        this.userAnswer = userAnswer;
    }

    public int getScore() {
        return score;
    }

    public void setScore(int score) {
        this.score = score;
    }

    public String getFeedbackText() {
        return feedbackText;
    }

    public void setFeedbackText(String feedbackText) {
        this.feedbackText = feedbackText;
    }
}
