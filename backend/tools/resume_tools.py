import pdfplumber
import re
from sentence_transformers import SentenceTransformer
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

# Load model at module level
model = SentenceTransformer('all-MiniLM-L6-v2')

SKILLS_DB = [
    "python", "java", "javascript", "typescript", "react", "nodejs", "flask", "django",
    "fastapi", "sql", "postgresql", "mongodb", "docker", "kubernetes", "aws", "gcp",
    "git", "machine learning", "deep learning", "nlp", "data analysis", "pandas",
    "numpy", "scikit-learn", "tensorflow", "pytorch", "html", "css", "restful api",
    "agile", "linux", "c++", "redis", "tailwind", "next.js"
]

def extract_resume_text(pdf_path: str) -> str:
    """Extracts text content from a PDF resume. Return lowercased stripped text."""
    text = ""
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
    except Exception as e:
        print(f"Error reading PDF: {e}")
    return text.lower().strip()

def extract_skills_from_text(text: str) -> list:
    """Extracts technical skills from resume text using regex word boundary matching."""
    found_skills = []
    text_lower = text.lower()
    for skill in SKILLS_DB:
        escaped_skill = re.escape(skill)
        pattern = r'(?<!\w)' + escaped_skill + r'(?!\w)'
        if re.search(pattern, text_lower):
            found_skills.append(skill)
    return found_skills

def compute_match_score(resume_text: str, job_description: str, required_skills: str) -> dict:
    """
    Computes a match score between a resume and job description.
    Returns the score, matched skills, and all found skills in the resume.
    """
    if not resume_text or not job_description:
        return {"match_score": 0.0, "matched_skills": "", "all_resume_skills": ""}

    # Compute cosine similarity
    res_emb = model.encode([resume_text])
    job_emb = model.encode([job_description])
    
    sim = cosine_similarity(res_emb, job_emb)[0][0]
    base_score = float(sim) * 100
    
    # Extract skills
    resume_skills_list = extract_skills_from_text(resume_text)
    
    # Parse required skills
    req_skills_list = [s.strip().lower() for s in required_skills.split(',') if s.strip()]
    
    matched = set(resume_skills_list).intersection(set(req_skills_list))
    
    # Calculate skill bonus
    bonus = 0
    if req_skills_list:
        bonus = (len(matched) / len(req_skills_list)) * 20
        
    final_score = min(100.0, base_score + bonus)
    
    return {
        "match_score": round(final_score, 2),
        "matched_skills": ", ".join(list(matched)),
        "all_resume_skills": ", ".join(resume_skills_list)
    }
