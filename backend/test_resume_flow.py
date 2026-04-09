import sys, os, time, subprocess, requests

print("=== STEP 1: Create Test Resume PDF ===")
os.makedirs("uploads", exist_ok=True)

try:
    from reportlab.pdfgen import canvas
except ImportError:
    print("Installing reportlab...")
    os.system(f"{sys.executable} -m pip install reportlab")
    from reportlab.pdfgen import canvas

c = canvas.Canvas('uploads/test_resume_generated.pdf')
c.drawString(100, 750, 'Arjun Das - Python Developer')
c.drawString(100, 720, 'python flask django postgresql docker aws')
c.save()
print("PDF created.")

print("\n=== STEP 2: Resume Text Extraction ===")
sys.path.insert(0, os.getcwd())
try:
    from tools.resume_tools import extract_resume_text, extract_skills_from_text, compute_match_score

    text = extract_resume_text('uploads/test_resume_generated.pdf')
    print('Extracted text:', text)

    skills = extract_skills_from_text(text)
    print('Skills found:', skills)

    print("\n=== STEP 3: Match Score ===")
    job_desc = 'Build REST APIs using Flask and Django. Work with PostgreSQL databases. Deploy on AWS.'
    required_skills = 'python, flask, django, postgresql, aws'

    result = compute_match_score(text, job_desc, required_skills)
    match_score = result.get('match_score')
    print('Match score:', match_score)
    print('Matched skills:', result.get('matched_skills'))
except Exception as e:
    print("NLP Failed:", e)


print("\n=== STEP 4: Test Full Apply Flow via API ===")
base_url = "http://localhost:5000/api"

print("Checking FastAPI...")
try:
    requests.get(f"http://localhost:5000/")
    proc = None
except:
    proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "api.main:app", "--port", "5000"])
    time.sleep(6)


try:
    cand_res = requests.post(f"{base_url}/auth/login", json={"email":"arjun@gmail.com", "password":"pass123"})
    if cand_res.status_code != 200:
        requests.post(f"{base_url}/auth/register", json={"name":"Arjun Das", "email":"arjun@gmail.com", "password":"pass123", "role":"candidate"})
        cand_res = requests.post(f"{base_url}/auth/login", json={"email":"arjun@gmail.com", "password":"pass123"})
    cand_token = cand_res.json().get("token")

    with open('uploads/test_resume_generated.pdf', 'rb') as f:
        upload_res = requests.post(
            f"{base_url}/candidates/upload-resume",
            headers={"Authorization": f"Bearer {cand_token}"},
            files={"file": ('test_resume_generated.pdf', f, 'application/pdf')}
        )
    print("\nUpload Response:", upload_res.text)

    # Need HR token to post a job manually because DB might be cleared
    hr_res = requests.post(f"{base_url}/auth/login", json={"email":"hr@company.com", "password":"pass123"})
    hr_token = hr_res.json().get("token")
    requests.post(f"{base_url}/jobs/", json={"title":"Developer","description":"Python backend","required_skills":"python,flask","experience":"1","location":"Remote"}, headers={"Authorization": f"Bearer {hr_token}"})

    apply_res = requests.post(
        f"{base_url}/candidates/apply/1",
        headers={"Authorization": f"Bearer {cand_token}"}
    )
    print("\nApply Response:", apply_res.text)

except Exception as e:
    print("HTTP API Failed:", e)

if proc:
    proc.terminate()
    proc.wait()

print("\nRESUME SCORING TEST — Complete.")
