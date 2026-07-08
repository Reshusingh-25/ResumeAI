# ResumeAI: AI-Powered Resume Analyzer & Mock Interview System

A multi-tier web application designed to help job seekers optimize their resumes for Applicant Tracking Systems (ATS) and practice technical interviews with a mock AI interviewer.

## Features
- **User Authentication**: Secure sign-up/login with JWT authorization.
- **ATS Resume Parsing & Analysis**: Extract text, contact details, and keywords from PDF/DOCX files. Visual ATS matching scores (0-100), missing keyword detection, grammar analyses, and formatting recommendations.
- **AI Mock Interview Simulator**: Choose a job role (Java Developer, AI/ML Engineer, Web Developer) to receive personalized technical questions. Practice answers via text or speech, and receive instant scorecards and feedback for each answer.
- **Dashboard Analytics**: Visual tracker for average mock scores, resume attempts, recommended learning skills, and performance history reports.
- **MySQL & H2 Database Dialects**: Default zero-configuration running using an in-memory H2 database, with easy toggles for MySQL connection databases.

---

## Tech Stack
- **Frontend**: React (Vite, JavaScript, Vanilla CSS, Lucide icons)
- **Backend**: Spring Boot 3.3.x (Java 25/21, Spring Security + JWT, JPA/Hibernate, H2 database/MySQL)
- **AI Service**: Python 3.12 (FastAPI, uvicorn, pdfminer.six, docx2txt, scikit-learn, optional OpenAI GPT Integration)

---

## Getting Started

### Prerequisites
Ensure you have the following installed on your machine:
- Node.js (v18+)
- Java JDK 21+ (Java 25 verified)
- Python 3.10+

### One-Click Launch (Windows)
Double-click the `run_all.bat` script in the project root. This launcher script will automatically open three command prompt windows running the services:
1. **Frontend Server** at `http://localhost:5173`
2. **Spring Boot Backend API** at `http://localhost:8080` (H2 database console at `http://localhost:8080/h2-console` with default username `sa` and password `password`)
3. **Python FastAPI AI Server** at `http://localhost:8000`

---

## Database Configuration (Switching to MySQL)
The system is configured to run with H2 database out-of-the-box. To switch to your local MySQL database:
1. Ensure your MySQL server is running.
2. Create a database schema named `resumeai_db` (you can use [Database/schema.sql](Database/schema.sql)).
3. In `backend/src/main/resources/application.properties`, uncomment/set:
   ```properties
   spring.profiles.active=mysql
   ```
4. Update the username and password details inside `backend/src/main/resources/application-mysql.properties`.
5. Restart the backend service.

---

## AI Configuration (Switching to OpenAI API)
The Python AI service runs a local heuristic NLP match out-of-the-box. To unlock advanced LLM-based evaluation and question generation:
1. Create a `.env` file in the `AI/` directory.
2. Add your OpenAI API key:
   ```env
   OPENAI_API_KEY=your_actual_openai_key_here
   ```
3. Restart the Python AI service. It will automatically detect the key and switch to OpenAI evaluations.
