import sys
import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database.db import get_db
from database.models import User, Candidate, Job, Application, Interview
from .auth import get_current_user_dep
from tools.resume_tools import extract_resume_text, compute_match_score

sys.path.append(
    os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
)

router = APIRouter()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


class ProfileUpdate(BaseModel):
    experience_years: float
    skills: str


class ScheduleRequest(BaseModel):
    chosen_slot: str


# ─────────────────────────────────────────
# UPLOAD RESUME
# ─────────────────────────────────────────
@router.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    if current_user.role != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can upload resumes"
        )

    file_path = os.path.join(
        UPLOAD_DIR, f"{current_user.id}_{file.filename}"
    )
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    text = extract_resume_text(file_path)

    candidate = db.query(Candidate).filter(
        Candidate.user_id == current_user.id
    ).first()

    if not candidate:
        candidate = Candidate(
            user_id=current_user.id,
            resume_path=file_path,
            resume_text=text
        )
        db.add(candidate)
    else:
        candidate.resume_path = file_path
        candidate.resume_text = text

    db.commit()
    db.refresh(candidate)
    return {
        "message": "Resume uploaded successfully",
        "candidate_id": candidate.id
    }


# ─────────────────────────────────────────
# VIEW RESUME
# ─────────────────────────────────────────
@router.get("/my-resume")
def view_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    candidate = db.query(Candidate).filter(
        Candidate.user_id == current_user.id
    ).first()

    if not candidate or not candidate.resume_path:
        raise HTTPException(
            status_code=404,
            detail="No resume uploaded yet"
        )

    if not os.path.exists(candidate.resume_path):
        raise HTTPException(
            status_code=404,
            detail="Resume file not found on server"
        )

    return FileResponse(
        path=candidate.resume_path,
        media_type="application/pdf",
        filename=os.path.basename(candidate.resume_path)
    )


# ─────────────────────────────────────────
# RESUME INFO
# ─────────────────────────────────────────
@router.get("/my-resume-info")
def get_resume_info(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    candidate = db.query(Candidate).filter(
        Candidate.user_id == current_user.id
    ).first()

    if not candidate or not candidate.resume_path:
        return {
            "has_resume": False,
            "filename": None,
            "skills": None
        }

    return {
        "has_resume": True,
        "filename": os.path.basename(candidate.resume_path),
        "skills": candidate.skills or ""
    }


# ─────────────────────────────────────────
# APPLY FOR JOB
# ─────────────────────────────────────────
@router.post("/apply/{job_id}")
def apply_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    if current_user.role != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can apply"
        )

    candidate = db.query(Candidate).filter(
        Candidate.user_id == current_user.id
    ).first()
    if not candidate or not candidate.resume_text:
        raise HTTPException(
            status_code=400,
            detail="Please upload a resume first"
        )

    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    existing_app = db.query(Application).filter(
        Application.candidate_id == candidate.id,
        Application.job_id == job.id
    ).first()
    if existing_app:
        raise HTTPException(
            status_code=400,
            detail="Already applied to this job"
        )

    score_data = compute_match_score(
        candidate.resume_text,
        job.description,
        job.required_skills
    )

    app = Application(
        candidate_id=candidate.id,
        job_id=job.id,
        match_score=score_data.get("match_score", 0),
        matched_skills=score_data.get("matched_skills", ""),
        status="Applied"
    )
    candidate.skills = score_data.get("all_resume_skills", "")
    db.add(app)
    db.commit()

    return {
        "message": "Successfully applied",
        "score": app.match_score,
        "matched_skills": app.matched_skills
    }


# ─────────────────────────────────────────
# SHORTLIST CANDIDATE (Step 1)
# ─────────────────────────────────────────
@router.post("/shortlist/{application_id}")
def shortlist_candidate(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    if current_user.role != "hr":
        raise HTTPException(
            status_code=403,
            detail="Only HR can shortlist"
        )

    app = db.query(Application).filter(
        Application.id == application_id
    ).first()
    if not app:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    if app.status != "Applied":
        raise HTTPException(
            status_code=400,
            detail=f"Cannot shortlist. Current status: {app.status}"
        )

    app.status = "Shortlisted"
    db.commit()

    return {
        "message": "Candidate shortlisted successfully",
        "status": "Shortlisted",
        "application_id": application_id
    }


# ─────────────────────────────────────────
# GET AVAILABLE SLOTS
# Returns conflict-free slots for HR to pick
# ─────────────────────────────────────────
@router.get("/available-slots")
def get_available_slots(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    if current_user.role != "hr":
        raise HTTPException(
            status_code=403,
            detail="HR access only"
        )

    from tools.schedule_tools import generate_interview_slots
    slots = generate_interview_slots(num_slots=15)

    return {
        "slots": slots,
        "total": len(slots)
    }


# ─────────────────────────────────────────
# SCHEDULE INTERVIEW (Step 2)
# HR picks a slot from the modal picker
# ─────────────────────────────────────────
@router.post("/schedule-interview/{application_id}")
def schedule_interview(
    application_id: int,
    req: ScheduleRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    if current_user.role != "hr":
        raise HTTPException(
            status_code=403,
            detail="Only HR can schedule interviews"
        )

    app = db.query(Application).filter(
        Application.id == application_id
    ).first()
    if not app:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    if app.status != "Shortlisted":
        raise HTTPException(
            status_code=400,
            detail="Candidate must be Shortlisted before scheduling"
        )

    job = db.query(Job).filter(Job.id == app.job_id).first()
    cand = db.query(Candidate).filter(
        Candidate.id == app.candidate_id
    ).first()
    user = db.query(User).filter(
        User.id == cand.user_id
    ).first()

    # Check chosen slot is not already taken
    slot_taken = db.query(Interview).filter(
        Interview.scheduled_time == req.chosen_slot
    ).first()

    if slot_taken:
        raise HTTPException(
            status_code=400,
            detail=(
                f"The slot '{req.chosen_slot}' was just taken. "
                f"Please go back and select a different slot."
            )
        )

    confirmation_message = (
        f"Interview successfully booked for {user.name} "
        f"regarding {job.title} on {req.chosen_slot} "
        f"with HR Team."
    )

    existing_interview = db.query(Interview).filter(
        Interview.application_id == app.id
    ).first()

    if not existing_interview:
        interview = Interview(
            application_id=app.id,
            candidate_id=cand.id,
            job_id=job.id,
            scheduled_time=req.chosen_slot,
            interviewer="HR Team",
            status="Scheduled",
            notes=confirmation_message
        )
        db.add(interview)
    else:
        existing_interview.scheduled_time = req.chosen_slot
        existing_interview.interviewer = "HR Team"
        existing_interview.notes = confirmation_message

    app.status = "Interview Scheduled"
    db.commit()

    return {
        "message": "Interview scheduled successfully",
        "scheduled_time": req.chosen_slot,
        "interviewer": "HR Team",
        "confirmation": confirmation_message
    }


# ─────────────────────────────────────────
# MY APPLICATIONS (Candidate view)
# ─────────────────────────────────────────
@router.get("/my-applications")
def my_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    if current_user.role != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Candidates only"
        )

    candidate = db.query(Candidate).filter(
        Candidate.user_id == current_user.id
    ).first()
    if not candidate:
        return []

    apps = db.query(Application).filter(
        Application.candidate_id == candidate.id
    ).all()

    results = []
    for app in apps:
        job = app.job
        interview = db.query(Interview).filter(
            Interview.application_id == app.id
        ).first()
        results.append({
            "application_id": app.id,
            "job_title": job.title if job else "Unknown",
            "job_id": app.job_id,
            "job_location": job.location if job else "",
            "status": app.status,
            "match_score": round(app.match_score, 1)
                           if app.match_score else 0,
            "matched_skills": app.matched_skills or "",
            "applied_at": str(app.applied_at),
            "interview_time": interview.scheduled_time
                              if interview else None,
            "interview_details": interview.notes
                                 if interview else None
        })
    return results


# ─────────────────────────────────────────
# CANDIDATE PROFILE — GET
# ─────────────────────────────────────────
@router.get("/profile")
def get_candidate_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    candidate = db.query(Candidate).filter(
        Candidate.user_id == current_user.id
    ).first()
    return {
        "experience_years": candidate.experience_years
                            if candidate else 0,
        "skills": candidate.skills if candidate else ""
    }


# ─────────────────────────────────────────
# CANDIDATE PROFILE — UPDATE
# ─────────────────────────────────────────
@router.put("/profile")
def update_profile(
    req: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    candidate = db.query(Candidate).filter(
        Candidate.user_id == current_user.id
    ).first()
    if not candidate:
        candidate = Candidate(
            user_id=current_user.id,
            experience_years=req.experience_years,
            skills=req.skills
        )
        db.add(candidate)
    else:
        candidate.experience_years = req.experience_years
        candidate.skills = req.skills
    db.commit()
    return {"message": "Profile updated successfully"}