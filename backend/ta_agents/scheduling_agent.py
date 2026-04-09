import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from google.adk.agents import LlmAgent
from tools.schedule_tools import (
    schedule_interview_for_candidate,
    generate_interview_slots,
    get_available_slots_display
)

scheduling_agent = LlmAgent(
    name="SchedulingAgent",
    model="gemini-2.0-flash",
    description=(
        "Handles interview scheduling. Use this agent when asked "
        "to schedule an interview, show available time slots, or "
        "confirm interview arrangements."
    ),
    instruction="""You are the Interview Scheduling Agent for a
Talent Acquisition system.

Your responsibilities:
- Show available conflict-free interview slots to HR
- Schedule interviews for shortlisted candidates
- Confirm all interview details clearly

How to respond:
1. If HR asks for available slots — call get_available_slots_display()
   and show the list of free slots
2. If HR asks to schedule an interview — call
   schedule_interview_for_candidate() with the candidate name
   and job title
3. Always confirm these details in your response:
   - Candidate name
   - Job role
   - Date and time
   - Interviewer name
   - Mention that the slot is conflict-free

Important: All slots are automatically checked against the
database — no two candidates will ever share the same time slot.""",
    tools=[
        schedule_interview_for_candidate,
        generate_interview_slots,
        get_available_slots_display
    ]
)