import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from database.db import get_db
from database.models import Job, Application, Interview, User
from .auth import get_current_user_dep
from collections import Counter

router = APIRouter()

@router.get("/")
def get_analytics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user_dep)):
    if current_user.role != "hr":
        raise HTTPException(status_code=403, detail="HR only")
        
    total_jobs = db.query(Job).count()
    total_apps = db.query(Application).count()
    total_interviews = db.query(Interview).count()
    
    avg_score = db.query(func.avg(Application.match_score)).scalar() or 0.0
    
    jobs = db.query(Job).all()
    job_stats = []
    all_skills = []
    
    for j in jobs:
        apps = db.query(Application).filter(Application.job_id == j.id).all()
        app_count = len(apps)
        shortlisted = sum(1 for a in apps if a.status in ["Shortlisted", "Scheduled"])
        j_avg = sum(a.match_score for a in apps) / app_count if app_count > 0 else 0
        
        job_stats.append({
            "title": j.title,
            "applicant_count": app_count,
            "avg_score": round(j_avg, 2),
            "shortlisted_count": shortlisted
        })
        
        if j.required_skills:
            skills = [s.strip().lower() for s in j.required_skills.split(',') if s.strip()]
            all_skills.extend(skills)
            
    top_skills = [s[0] for s in Counter(all_skills).most_common(3)]
    
    return {
        "total_jobs": total_jobs,
        "total_applications": total_apps,
        "total_interviews": total_interviews,
        "average_match_score": round(avg_score, 2),
        "job_stats": job_stats,
        "top_skills": top_skills
    }
