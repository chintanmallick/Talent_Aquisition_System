import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database.db import get_db
from database.models import Job, Application, User
from .auth import get_current_user_dep

router = APIRouter()

class JobCreate(BaseModel):
    title: str
    description: str
    required_skills: str
    experience: str
    location: str

@router.get("/")
def list_jobs(db: Session = Depends(get_db)):
    jobs = db.query(Job).filter(Job.is_active == True).order_by(Job.created_at.desc()).all()
    return jobs

@router.post("/")
def create_job(req: JobCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user_dep)):
    if current_user.role != "hr":
        raise HTTPException(status_code=403, detail="Only HR can create jobs")
        
    new_job = Job(
        title=req.title,
        description=req.description,
        required_skills=req.required_skills,
        experience=req.experience,
        location=req.location,
        posted_by=current_user.id
    )
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return new_job

@router.get("/{job_id}/applicants")
def get_applicants(job_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user_dep)):
    if current_user.role != "hr":
        raise HTTPException(status_code=403, detail="Only HR can view applicants")
        
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
        
    apps = db.query(Application).filter(Application.job_id == job_id).order_by(Application.match_score.desc()).all()
    
    results = []
    for app in apps:
        candidate = app.candidate
        user = candidate.user if candidate else None
        results.append({
            "application_id": app.id,
            "candidate_id": candidate.id if candidate else None,
            "name": user.name if user else "Unknown",
            "email": user.email if user else "Unknown",
            "match_score": app.match_score,
            "matched_skills": app.matched_skills,
            "status": app.status,
            "resume_path": candidate.resume_path if candidate else None,
            "experience_years": candidate.experience_years if candidate else None,
            "applied_at": app.applied_at
        })
    return results
