from google.adk.agents import LlmAgent
from tools.db_tools import get_top_candidates_for_job

screening_agent = LlmAgent(
    name="ScreeningAgent",
    model="gemini-2.0-flash",
    description="Handles resume screening and candidate ranking queries. Use when asked about match scores, top candidates for a role, skill matching, or shortlisting decisions.",
    instruction="""You are the Screening Agent. Call get_top_candidates_for_job() with the job title. Always show match score %, matched skills, and status. Recommend shortlisting if score >= 70%.""",
    tools=[get_top_candidates_for_job]
)
