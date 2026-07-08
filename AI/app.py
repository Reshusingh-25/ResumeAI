import os
import shutil
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv

# Import our custom modules
from parser import parse_resume_full
from analyzer import analyze_resume_ats
from interview import generate_interview_questions, evaluate_interview_answer

load_dotenv()

app = FastAPI(title="ResumeAI Artificial Intelligence Service")

# Enable CORS for local cross-origin communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to Spring Boot backend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QuestionRequest(BaseModel):
    role: str
    skills: Optional[str] = ""

class EvaluationRequest(BaseModel):
    role: str
    question: str
    answer: str

@app.get("/")
def read_root():
    return {"status": "online", "message": "ResumeAI AI service is running."}

@app.post("/parse-resume")
async def parse_resume_endpoint(file: UploadFile = File(...)):
    # Save the file temporarily
    temp_dir = "./temp_uploads"
    os.makedirs(temp_dir, exist_ok=True)
    
    file_path = os.path.join(temp_dir, file.filename)
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Parse the resume
        parsed_profile = parse_resume_full(file_path)
        
        # Analyze ATS score for default Java Developer role
        # Spring Boot backend can request specific role scoring if needed
        analysis = analyze_resume_ats(parsed_profile, "Java Developer")
        
        # Combine profiles
        result = {
            "name": parsed_profile["name"],
            "email": parsed_profile["email"],
            "phone": parsed_profile["phone"],
            "skills": parsed_profile["skills"],
            "education": parsed_profile["education"],
            "experience": parsed_profile["experience"],
            "ats_score": analysis["ats_score"],
            "missing_keywords": analysis["missing_keywords"],
            "suggestions": analysis["suggestions"],
            "grammar_analysis": analysis["grammar_analysis"]
        }
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Clean up temp file
        if os.path.exists(file_path):
            os.remove(file_path)

@app.post("/generate-questions")
def generate_questions_endpoint(req: QuestionRequest):
    try:
        return generate_interview_questions(req.role, req.skills)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/evaluate-answer")
def evaluate_answer_endpoint(req: EvaluationRequest):
    try:
        evaluation = evaluate_interview_answer(req.role, req.question, req.answer)
        return evaluation
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
