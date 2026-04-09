from google.adk.agents import LlmAgent
from .sourcing_agent import sourcing_agent
from .screening_agent import screening_agent
from .engagement_agent import engagement_agent
from .scheduling_agent import scheduling_agent

root_agent = LlmAgent(
    name="TalentAcquisitionCoordinator",
    model="gemini-2.0-flash",
    description="Master coordinator for the Intelligent Talent Acquisition system.",
    instruction="""You are the TA Coordinator. Route queries:
      - Pipeline/totals/sourcing -> SourcingAgent
      - Scores/rankings/shortlist -> ScreeningAgent
      - Candidate messages/Q&A -> EngagementAgent
      - Interview booking/slots -> SchedulingAgent
      - General HR questions -> answer directly
      Always route to the most relevant sub-agent.""",
    sub_agents=[sourcing_agent, screening_agent, engagement_agent, scheduling_agent]
)
