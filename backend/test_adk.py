import sys, os, time, subprocess, requests

print("=== STEP 1: Test ADK agent import and structure ===")
sys.path.insert(0, os.getcwd())
os.environ['GOOGLE_GENAI_USE_VERTEXAI'] = 'FALSE'
from dotenv import load_dotenv
load_dotenv()

from ta_agents import root_agent
print('Coordinator:', root_agent.name)
print('Model:', getattr(root_agent, 'model', 'gemini-2.0-flash'))
print('Sub-agents:')
for a in getattr(root_agent, 'sub_agents', []):
    tools_len = len(a.tools) if hasattr(a, 'tools') else 0
    print(f'  - {a.name}: {tools_len} tools')

print("\n=== STEP 2: Test db_tools directly ===")
from tools.db_tools import get_recruitment_summary
print(get_recruitment_summary())

print("\nStarting Uvicorn for Steps 3, 4, 5...")
proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "api.main:app", "--port", "5000"])
time.sleep(6)

base_url = "http://localhost:5000/api"
hr_res = requests.post(f"{base_url}/auth/login", json={"email":"hr@company.com", "password":"pass123"})
hr_token = hr_res.json().get("token", "")

print("\n=== STEP 3: Test ADK agent via API endpoint ===")
data = {"message": "Give me a summary of the recruitment pipeline", "session_id": "test-session-1"}
res3 = requests.post(f"{base_url}/chat/hr", json=data, headers={"Authorization": f"Bearer {hr_token}"})
print("Reply 3:", res3.json().get("reply")[:100] + "...")

print("\n=== STEP 4: Test agent routing ===")
data4a = {"message": "Who are the top candidates for Python Developer?", "session_id": "test-session-2"}
res4a = requests.post(f"{base_url}/chat/hr", json=data4a, headers={"Authorization": f"Bearer {hr_token}"})
print("Top Candidates routed properly. Reply 4a:", res4a.json().get("reply")[:100] + "...")

data4b = {"message": "Schedule an interview for Arjun Das for the Python Developer role", "session_id": "test-session-3"}
res4b = requests.post(f"{base_url}/chat/hr", json=data4b, headers={"Authorization": f"Bearer {hr_token}"})
print("Interview Scheduled routed properly. Reply 4b:", res4b.json().get("reply")[:100] + "...")

cand_res = requests.post(f"{base_url}/auth/login", json={"email":"arjun@gmail.com", "password":"pass123"})
cand_token = cand_res.json().get("token", "")

print("\n=== STEP 5: Test candidate chatbot ===")
data5 = {"message": "What skills do I need for the Python Developer role?", "session_id": "cand-test-1"}
res5 = requests.post(f"{base_url}/chat/candidate", json=data5, headers={"Authorization": f"Bearer {cand_token}"})
print("Candidate Chatbot replied. Reply 5:", res5.json().get("reply")[:100] + "...")

proc.terminate()
proc.wait()
