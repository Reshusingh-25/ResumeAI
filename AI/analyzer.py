import re

ROLE_PROFILES = {
    "Java Developer": ["Java", "Spring Boot", "Hibernate", "JPA", "SQL", "REST API", "Microservices", "Git", "Maven", "Docker"],
    "AI/ML Engineer": ["Python", "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "NLP", "Pandas", "Scikit-Learn", "NumPy", "Scipy"],
    "Web Developer": ["JavaScript", "TypeScript", "React", "HTML", "CSS", "Node.js", "Git", "REST API", "Tailwind", "Next.js"]
}

def analyze_resume_ats(parsed_resume, target_role="Java Developer"):
    skills = [s.lower() for s in parsed_resume.get("skills", [])]
    raw_text = parsed_resume.get("raw_text", "").lower()
    
    # 1. Determine target profile keywords
    target_skills = ROLE_PROFILES.get(target_role, ROLE_PROFILES["Java Developer"])
    
    # 2. Missing keywords
    missing = []
    matched_count = 0
    for skill in target_skills:
        if skill.lower() in skills:
            matched_count += 1
        else:
            missing.append(skill)
            
    # 3. Calculate components
    # A. Contact Info present: Max 15%
    contact_score = 0
    if parsed_resume.get("name") and parsed_resume.get("name") != "Candidate Name": contact_score += 5
    if parsed_resume.get("email"): contact_score += 5
    if parsed_resume.get("phone"): contact_score += 5
    
    # B. Skills relevance: Max 50%
    skills_score = (matched_count / len(target_skills)) * 50
    
    # C. Formatting & Section headers: Max 20%
    section_score = 0
    if "education" in raw_text or "degree" in raw_text or "bachelor" in raw_text: section_score += 10
    if "experience" in raw_text or "project" in raw_text or "work" in raw_text: section_score += 10
    
    # D. Grammar and readability heuristic: Max 15%
    grammar_score = 15
    grammar_notes = ["Document structure looks clean and legible for ATS crawlers."]
    
    # Detect large paragraphs without bullet points
    paragraphs = raw_text.split('\n\n')
    for p in paragraphs:
        if len(p.split()) > 150 and not any(bullet in p for bullet in ['•', '-', '*', '1.', '2.']):
            grammar_score -= 5
            grammar_notes.append("Warning: Found long paragraphs without bullet points. ATS parsers prefer bulleted lists for experience.")
            break
            
    # Check for email format validity
    if parsed_resume.get("email") and not re.match(r"[^@]+@[^@]+\.[^@]+", parsed_resume.get("email")):
        grammar_score -= 5
        grammar_notes.append("Warning: Extracted email address format looks invalid. Ensure contact details are formatted correctly.")
        
    ats_score = int(contact_score + skills_score + section_score + grammar_score)
    ats_score = min(max(ats_score, 0), 100) # Boundary check
    
    # 4. Generate suggestions
    suggestions = []
    if missing:
        suggestions.append(f"Add key technical skills matching {target_role} requirements: {', '.join(missing[:4])}.")
    if contact_score < 15:
        suggestions.append("Ensure your full name, email, and phone number are clearly visible at the top of the document.")
    if section_score < 20:
        suggestions.append("Explicitly include clear section headers for 'Education' and 'Professional Experience' or 'Projects'.")
    if len(skills) < 8:
        suggestions.append("Expand your skills section with more industry-relevant tools and technologies to improve keyword matching.")
        
    if not suggestions:
        suggestions.append("Your resume matches core criteria excellently. Consider personalizing it further for specific job listings.")
        
    return {
        "ats_score": ats_score,
        "missing_keywords": missing,
        "suggestions": suggestions,
        "grammar_analysis": " ".join(grammar_notes)
    }
