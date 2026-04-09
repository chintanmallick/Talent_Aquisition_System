import requests
import json
import time

BASE_URL = "http://localhost:5000/api"

def run_seed():
    print("--- Starting Data Seeding ---")
    
    # 1. Register HR user
    hr_data = {
        "name": "Priya Sharma",
        "email": "hr@company.com",
        "password": "pass123",
        "role": "hr"
    }
    r = requests.post(f"{BASE_URL}/auth/register", json=hr_data)
    print("HR Registration:", r.status_code, r.json())

    # 2. Login as HR
    login_data = {"email": "hr@company.com", "password": "pass123"}
    r = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    print("HR Login:", r.status_code)
    try:
        hr_token = r.json()["token"]
    except KeyError:
        print("Failed to login as HR. Exiting.")
        return
    hr_headers = {"Authorization": f"Bearer {hr_token}"}

    # 3. Post 3 jobs
    jobs = [
        {
            "title": "Python Backend Developer",
            "description": "Build REST APIs with Flask/Django. Work with PostgreSQL, Docker, AWS. Lead backend development for our growing platform.",
            "required_skills": "python, flask, django, postgresql, docker, aws",
            "experience": "2-4 years",
            "location": "Kolkata"
        },
        {
            "title": "React Frontend Engineer",
            "description": "Build modern UIs with React and TypeScript. Own the frontend architecture. Collaborate with design team.",
            "required_skills": "react, javascript, typescript, html, css",
            "experience": "1-3 years",
            "location": "Remote"
        },
        {
            "title": "ML / Data Scientist",
            "description": "Build and deploy ML models at scale. Work with large datasets, deep learning frameworks, and MLOps pipelines.",
            "required_skills": "python, machine learning, pandas, scikit-learn, tensorflow, numpy",
            "experience": "2-5 years",
            "location": "Kolkata"
        }
    ]

    job_ids = []
    for j in jobs:
        rj = requests.post(f"{BASE_URL}/jobs/", json=j, headers=hr_headers)
        if rj.status_code == 200:
            job_ids.append(rj.json().get("id"))
            print(f"Created Job: {j['title']} (ID: {rj.json().get('id')})")
        else:
            print(f"Failed to create Job: {j['title']}", rj.json())

    # 4. Register 2 candidate users
    candidates = [
        {"name": "Arjun Das", "email": "arjun@gmail.com", "password": "pass123", "role": "candidate"},
        {"name": "Sneha Roy", "email": "sneha@gmail.com", "password": "pass123", "role": "candidate"}
    ]
    for c in candidates:
        rc = requests.post(f"{BASE_URL}/auth/register", json=c)
        print(f"Candidate Registration ({c['name']}):", rc.status_code, rc.json())
        
    print("\n--- Seeding Complete ---")
    print("HR Credentials: hr@company.com / pass123")
    print("Candidate 1: arjun@gmail.com / pass123")
    print("Candidate 2: sneha@gmail.com / pass123")
    print("Created Job IDs:", job_ids)

if __name__ == "__main__":
    time.sleep(1) # Ensure server is listening
    run_seed()
