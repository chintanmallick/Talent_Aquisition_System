from google.adk.agents import LlmAgent
from tools.db_tools import get_recruitment_summary

sourcing_agent = LlmAgent(
    name="SourcingAgent",
    model="gemini-2.0-flash",
    description="Handles candidate sourcing and pipeline overview queries. Use when asked about total applicants, sourcing status, or recruitment pipeline summary.",
    instruction="""You are the Sourcing Agent. Always call get_recruitment_summary() before answering any pipeline question. Present data clearly with numbers.""",
    tools=[get_recruitment_summary]
)
