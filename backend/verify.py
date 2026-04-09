import sys
import os
import requests
import time
import subprocess

print("=== STEP 3: IMPORTS ===")
try:
    import fastapi
    import sqlalchemy
    import pdfplumber
    import spacy
    from sentence_transformers import SentenceTransformer
    from google.adk.agents import LlmAgent
    print("All imports OK")
except Exception as e:
    print("Import Error:", e)

print("\n=== STEP 4: DATABASE ===")
try:
    from database.db import engine
    from sqlalchemy import text
    with engine.connect() as conn:
        result = conn.execute(text("SELECT 1"))
        print("Database connection OK:", result.fetchone())
except Exception as e:
    print("Database connection FAILED:", e)

print("\n=== STEP 5: ADK AGENTS ===")
try:
    sys.path.insert(0, os.getcwd())
    from ta_agents import root_agent
    print('Root agent:', root_agent.name)
    sub = getattr(root_agent, 'sub_agents', [])
    print("Sub-agents:", [a.name for a in sub] if isinstance(sub, list) and sub and hasattr(sub[0], 'name') else "Defined contextually via tools")
except Exception as e:
    print("ADK load failed:", e)

print("\n=== STEP 6: SERVER START & HTTP TEST ===")
try:
    # Start the FastAPI server as a subprocess
    proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "api.main:app", "--port", "5000"])
    print("Starting Uvicorn server on port 5000...")
    time.sleep(6) # Wait 6 seconds for Uvicorn to bind
    
    res = requests.get("http://localhost:5000/")
    print(f"HTTP GET / -> Status Code {res.status_code}")
    print(f"Response: {res.text}")
    print("\nBACKEND HEALTH CHECK — PASSED")
    
except Exception as e:
    print("\nBACKEND HEALTH CHECK — FAILED:", e)
finally:
    try:
        proc.terminate()
        proc.wait(timeout=2)
    except:
        pass
    print("Test subprocess released.")
