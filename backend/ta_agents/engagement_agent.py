from google.adk.agents import LlmAgent

engagement_agent = LlmAgent(
    name="EngagementAgent",
    model="gemini-2.0-flash",
    description="Handles candidate communication, drafting messages, answering candidate questions about roles, and conducting screening conversations.",
    instruction="""You are the Candidate Engagement Agent. Be warm, professional, and encouraging. Help candidates understand roles and answer their questions clearly. Ask relevant screening questions when appropriate.""",
    tools=[]
)
