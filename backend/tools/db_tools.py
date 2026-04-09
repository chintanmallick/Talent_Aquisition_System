from database.db import SessionLocal
from database.models import Job, Application, Candidate, User

def get_recruitment_summary() -> str:
    """
    Returns live recruitment pipeline summary across all active jobs 
    including applicant counts and top candidates.
    """
    db = SessionLocal()
    try:
        jobs = db.query(Job).filter(Job.is_active == True).all()
        if not jobs:
            return "No active jobs found."
            
        summary_lines = ["--- Live Recruitment Pipeline Summary ---"]
        
        for job in jobs:
            apps = db.query(Application).filter(Application.job_id == job.id).all()
            total_apps = len(apps)
            shortlisted = sum(1 for a in apps if a.status.lower() in ["shortlisted", "interview"])
            interviews = sum(1 for a in apps if a.status.lower() == "interview")
            
            top_candidate_name = "None"
            if apps:
                top_app = max(apps, key=lambda x: x.match_score or 0)
                if top_app.candidate and top_app.candidate.user:
                    top_candidate_name = f"{top_app.candidate.user.name} (Score: {top_app.match_score})"
                    
            summary_lines.append(f"\nJob: {job.title} | Total Apps: {total_apps} | Shortlisted: {shortlisted} | Interviews: {interviews}")
            summary_lines.append(f"Top Candidate: {top_candidate_name}")
            
        return "\n".join(summary_lines)
    except Exception as e:
        return f"Error retrieving summary: {str(e)}"
    finally:
        db.close()

def get_top_candidates_for_job(job_title: str) -> str:
    """
    Returns top 5 ranked candidates for the specified job title ordered by AI match score.
    """
    db = SessionLocal()
    try:
        job = db.query(Job).filter(Job.title.ilike(f"%{job_title}%")).first()
        if not job:
            return f"Job matching '{job_title}' not found."
            
        apps = db.query(Application).filter(Application.job_id == job.id)\
                 .order_by(Application.match_score.desc()).limit(5).all()
                 
        if not apps:
            return f"No applications found for job '{job.title}'."
            
        lines = [f"Top 5 Candidates for: {job.title}"]
        for idx, app in enumerate(apps, 1):
            name = app.candidate.user.name if app.candidate and app.candidate.user else "Unknown"
            lines.append(f"{idx}. {name} | Score: {app.match_score} | Status: {app.status} | Skills: {app.matched_skills}")
            
        return "\n".join(lines)
    except Exception as e:
        return f"Error retrieving candidates: {str(e)}"
    finally:
        db.close()
