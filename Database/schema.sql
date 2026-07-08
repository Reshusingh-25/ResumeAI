-- MySQL Database Schema for ResumeAI Application
-- Database Name: resumeai_db

CREATE DATABASE IF NOT EXISTS resumeai_db;
USE resumeai_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(150) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'USER'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Resumes Table
CREATE TABLE IF NOT EXISTS resumes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    file_name VARCHAR(255),
    parsed_name VARCHAR(150),
    parsed_email VARCHAR(150),
    parsed_phone VARCHAR(50),
    parsed_skills VARCHAR(2000),
    parsed_education VARCHAR(2000),
    parsed_experience VARCHAR(2000),
    ats_score INT DEFAULT 0,
    missing_keywords VARCHAR(2000),
    improvement_suggestions VARCHAR(4000),
    grammar_analysis VARCHAR(2000),
    upload_date DATETIME,
    CONSTRAINT fk_resume_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Job Roles Table
CREATE TABLE IF NOT EXISTS job_roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(150) NOT NULL UNIQUE,
    description VARCHAR(1000)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Interview Sessions (Results) Table
CREATE TABLE IF NOT EXISTS interview_results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    job_role VARCHAR(150) NOT NULL,
    overall_score INT DEFAULT 0,
    overall_feedback VARCHAR(4000),
    interview_date DATETIME,
    CONSTRAINT fk_interview_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Feedbacks (Individual Answers Evaluation) Table
CREATE TABLE IF NOT EXISTS feedbacks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    interview_result_id BIGINT NOT NULL,
    question_text VARCHAR(1000) NOT NULL,
    user_answer VARCHAR(2000),
    score INT DEFAULT 0,
    feedback_text VARCHAR(2000),
    CONSTRAINT fk_feedback_session FOREIGN KEY (interview_result_id) REFERENCES interview_results(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default job roles
INSERT INTO job_roles (role_name, description) VALUES 
('Java Developer', 'Develop enterprise backend services, handle databases, and build scalable APIs using Java and Spring Boot.'),
('AI/ML Engineer', 'Design machine learning pipelines, train neural networks, and integrate NLP and computer vision systems using Python.'),
('Web Developer', 'Build interactive user interfaces and responsive web layouts using React, JavaScript, HTML, and CSS.')
ON DUPLICATE KEY UPDATE description=VALUES(description);
