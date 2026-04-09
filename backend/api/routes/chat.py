import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database.db import get_db
from database.models import User, ChatLog
from .auth import get_current_user_dep
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

router = APIRouter()

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
GROQ_MODEL = "llama-3.3-70b-versatile"


class ChatRequest(BaseModel):
    message: str
    session_id: str = "default"


@router.post("/hr")
async def chat_hr(
    req: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    if current_user.role != "hr":
        raise HTTPException(status_code=403, detail="HR only")

    user_log = ChatLog(
        user_id=current_user.id,
        role="user",
        message=req.message,
        agent_type="hr"
    )
    db.add(user_log)
    db.commit()

    try:
        from tools.db_tools import (get_recruitment_summary,
                                     get_top_candidates_for_job)
        from tools.schedule_tools import schedule_interview_for_candidate

        msg_lower = req.message.lower()

        if "pipeline" in msg_lower or "summary" in msg_lower:
            data = get_recruitment_summary()
            system_prompt = f"""You are the TalentAcquisition
Coordinator acting as SourcingAgent.
Use this live recruitment data to answer the HR question:

{data}

Be concise, professional, and quote actual numbers."""

        elif (
            "top candidates" in msg_lower or
            "best candidates" in msg_lower or
            "who applied" in msg_lower or
            "who are the" in msg_lower or
            "ranking" in msg_lower or
            "shortlist" in msg_lower or
            "candidates for" in msg_lower
        ):
            job_title = ""
            if "for " in msg_lower:
                job_title = req.message.split("for ")[-1].strip()
                job_title = job_title.rstrip("?.,!")

            data = get_top_candidates_for_job(job_title)

            system_prompt = f"""You are the ScreeningAgent
for a Talent Acquisition system.
Here is the REAL live data from the database:

{data}

Present this information clearly to the HR manager.
List candidates with their names, scores, and matched skills.
Recommend shortlisting anyone with a score above 70%."""

        elif "schedule" in msg_lower or "interview" in msg_lower:
            try:
                data = schedule_interview_for_candidate(
                    "the candidate", "the applied role"
                )
            except Exception:
                data = {"message": "Scheduling system is ready."}

            system_prompt = f"""You are the SchedulingAgent.
Interview scheduling details:

{data}

Confirm the details clearly to the HR manager."""

        else:
            data = get_recruitment_summary()
            system_prompt = f"""You are an intelligent HR
recruitment assistant for a Talent Acquisition system.
You have access to this LIVE data from the database:

{data}

Answer the HR question using ONLY this real data.
Do NOT make up or invent any candidate names or numbers.
Be professional and concise. Keep response under 150 words."""

        response = groq_client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user",   "content": req.message}
            ],
            max_tokens=400,
            temperature=0.7
        )

        reply = response.choices[0].message.content

        bot_log = ChatLog(
            user_id=current_user.id,
            role="assistant",
            message=reply,
            agent_type="hr"
        )
        db.add(bot_log)
        db.commit()

        return {"reply": reply, "session_id": req.session_id}

    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "rate_limit" in error_msg.lower():
            return {
                "reply": "I am receiving too many requests. "
                         "Please wait a moment and try again.",
                "session_id": req.session_id
            }
        return {
            "reply": f"Error: {error_msg}",
            "session_id": req.session_id
        }


@router.post("/candidate")
async def chat_candidate(
    req: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_dep)
):
    if current_user.role != "candidate":
        raise HTTPException(status_code=403,
                            detail="Candidate only")

    user_log = ChatLog(
        user_id=current_user.id,
        role="user",
        message=req.message,
        agent_type="candidate"
    )
    db.add(user_log)
    db.commit()

    try:
        system_prompt = """You are a warm and helpful recruitment
assistant (EngagementAgent) helping job candidates.
Your job is to:
- Answer questions about job roles clearly
- Help candidates understand required skills
- Encourage and motivate candidates
- Recommend relevant skills like Python, Flask, Django
  when applicable
Keep responses friendly, concise, under 120 words."""

        response = groq_client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user",   "content": req.message}
            ],
            max_tokens=400,
            temperature=0.7
        )

        reply = response.choices[0].message.content

        bot_log = ChatLog(
            user_id=current_user.id,
            role="assistant",
            message=reply,
            agent_type="candidate"
        )
        db.add(bot_log)
        db.commit()

        return {"reply": reply}

    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "rate_limit" in error_msg.lower():
            return {
                "reply": "I am a little busy right now. "
                         "Please try again in a moment."
            }
        return {
            "reply": f"Error: {error_msg}"
        }