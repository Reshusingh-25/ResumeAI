import re
import os
import docx2txt
from pdfminer.high_level import extract_text as extract_pdf_text

# Comprehensive set of tech skills to look for in resume
SKILLS_DATABASE = [
    # Programming Languages
    "java", "python", "javascript", "typescript", "c++", "c#", "ruby", "golang", "rust", "php", "scala", "kotlin", "swift", "sql", "html", "css",
    # Frameworks & Libraries
    "spring boot", "spring", "hibernate", "jpa", "react", "angular", "vue", "next.js", "express", "django", "flask", "fastapi", "laravel", 
    "nodejs", "jquery", "bootstrap", "tailwind", "redux", "pandas", "numpy", "scipy", "scikit-learn", "tensorflow", "pytorch", "keras", "nltk", "spacy",
    # Cloud & DevOps
    "aws", "azure", "gcp", "docker", "kubernetes", "git", "github", "gitlab", "jenkins", "ansible", "terraform", "ci/cd", "maven", "gradle",
    # Databases & Caching
    "mysql", "postgresql", "mongodb", "redis", "sqlite", "oracle", "mariadb", "cassandra", "elasticsearch",
    # Concepts / Domains
    "microservices", "rest api", "graphql", "machine learning", "deep learning", "nlp", "computer vision", "artificial intelligence", 
    "data structures", "algorithms", "system design", "agile", "scrum", "oop", "mvc"
]

def extract_text_from_file(file_path):
    ext = os.path.splitext(file_path)[1].lower()
    if ext == '.pdf':
        try:
            return extract_pdf_text(file_path)
        except Exception as e:
            print(f"Error reading PDF: {e}")
            return ""
    elif ext == '.docx':
        try:
            return docx2txt.process(file_path)
        except Exception as e:
            print(f"Error reading DOCX: {e}")
            return ""
    return ""

def clean_text(text):
    # Remove excessive whitespaces and normalize
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def parse_email(text):
    pattern = r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+'
    match = re.search(pattern, text)
    return match.group(0) if match else ""

def parse_phone(text):
    # Matches formats like +91 9999999999, 09999999999, 99999-99999, etc.
    pattern = r'(?:\+?\d{1,3}[- ]?)?\(?\d{3,5}\)?[- ]?\d{3,5}[- ]?\d{3,5}'
    match = re.search(pattern, text)
    return match.group(0).strip() if match else ""

def parse_name(text):
    # Heuristic: Name is usually in the first 2-3 lines of text
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    if not lines:
        return ""
    
    # Filter out common patterns from candidate name (emails, links, phone numbers)
    for line in lines[:3]:
        # If line contains email, number, or web links, skip it
        if '@' in line or 'http' in line or re.search(r'\d{5,}', line):
            continue
        # Names are usually 2-3 words (e.g. John Doe)
        words = line.split()
        if 1 <= len(words) <= 4:
            return line
            
    return "Candidate Name"

def parse_skills(text):
    text_lower = text.lower()
    extracted = []
    for skill in SKILLS_DATABASE:
        # Avoid partial match boundary check, e.g. "java" matches "javascript"
        # We use regex word boundaries
        pattern = r'\b' + re.escape(skill) + r'\b'
        # Special case for c++ and spring boot which contain special chars
        if skill in ["c++", "c#", "spring boot", "next.js", "ci/cd"]:
            pattern = re.escape(skill)
            
        if re.search(pattern, text_lower):
            extracted.append(skill.title())
    return extracted

def parse_sections(text):
    # Heuristically split education and experience sections
    education = []
    experience = []
    
    text_lower = text.lower()
    
    # Simple heuristics: search for section keywords and extract following paragraph
    edu_keywords = ["education", "academic qualification", "academic profile", "qualification"]
    exp_keywords = ["experience", "employment history", "work history", "professional experience"]
    
    # Find positions of sections
    edu_pos = -1
    exp_pos = -1
    
    for kw in edu_keywords:
        pos = text_lower.find(kw)
        if pos != -1:
            edu_pos = pos
            break
            
    for kw in exp_keywords:
        pos = text_lower.find(kw)
        if pos != -1:
            exp_pos = pos
            break
            
    # Extract text content
    if edu_pos != -1:
        end_pos = exp_pos if exp_pos > edu_pos else len(text)
        edu_text = text[edu_pos:end_pos].strip()
        # Clean section header
        edu_text = re.sub(r'^(?i)(education|academic qualification|academic profile|qualification)\b[:\-\s]*', '', edu_text)
        education = [line.strip() for line in edu_text.split('\n')[:5] if line.strip()]
        
    if exp_pos != -1:
        end_pos = edu_pos if edu_pos > exp_pos else len(text)
        exp_text = text[exp_pos:end_pos].strip()
        exp_text = re.sub(r'^(?i)(experience|employment history|work history|professional experience)\b[:\-\s]*', '', exp_text)
        experience = [line.strip() for line in exp_text.split('\n')[:5] if line.strip()]
        
    # Default fallbacks if parsing fails
    if not education:
        education = ["Refer to resume document for educational qualification details."]
    if not experience:
        experience = ["Refer to resume document for professional experience history."]
        
    return "\n".join(education[:4]), "\n".join(experience[:4])

def parse_resume_full(file_path):
    raw_text = extract_text_from_file(file_path)
    clean = clean_text(raw_text)
    
    name = parse_name(raw_text)
    email = parse_email(clean)
    phone = parse_phone(clean)
    skills = parse_skills(clean)
    education, experience = parse_sections(raw_text)
    
    return {
        "raw_text": raw_text,
        "name": name,
        "email": email,
        "phone": phone,
        "skills": skills,
        "education": education,
        "experience": experience
    }
