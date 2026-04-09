import requests

base_url = "http://localhost:5000/api"
passed = 0

def run_test(name, method, endpoint, json=None, headers=None, expected_status=None):
    global passed
    print(f"\n--- {name} ---")
    print(f"Command: curl -X {method} {base_url}{endpoint}")
    if json: print(f"Payload: {json}")
    try:
        res = requests.request(method, f"{base_url}{endpoint}", json=json, headers=headers)
        print(f"Response: {res.text}")
        if expected_status and res.status_code not in expected_status:
            if res.status_code == 400 and "Email already registered" in res.text:
                print("PASS (Already Exists)")
                passed += 1
                return res.json()
            print("FAIL")
            return res.json()
        print("PASS")
        passed += 1
        return res.json()
    except Exception as e:
        print("Exception:", e)
        print("FAIL")
        return None

run_test("TEST 1: Register HR user", "POST", "/auth/register", 
         json={"name":"Priya Sharma", "email":"hr@company.com", "password":"pass123", "role":"hr"}, expected_status=[200])

run_test("TEST 2: Register Candidate user", "POST", "/auth/register", 
         json={"name":"Arjun Das", "email":"arjun@gmail.com", "password":"pass123", "role":"candidate"}, expected_status=[200])

hr_data = run_test("TEST 3: Login as HR", "POST", "/auth/login", 
         json={"email":"hr@company.com", "password":"pass123"}, expected_status=[200])
hr_token = hr_data.get("token") if hr_data else ""

run_test("TEST 4: Post a job", "POST", "/jobs/", 
         json={"title":"Python Developer","description":"Build APIs","required_skills":"python,flask","experience":"2-4 years","location":"Kolkata"},
         headers={"Authorization": f"Bearer {hr_token}"}, expected_status=[200])

run_test("TEST 5: Get all jobs (public)", "GET", "/jobs/", expected_status=[200])

cand_data = run_test("TEST 6: Login as Candidate", "POST", "/auth/login", 
         json={"email":"arjun@gmail.com", "password":"pass123"}, expected_status=[200])
cand_token = cand_data.get("token") if cand_data else ""

run_test("TEST 7: Check my applications (candidate)", "GET", "/candidates/my-applications",
         headers={"Authorization": f"Bearer {cand_token}"}, expected_status=[200])

print(f"\nAPI TESTS — {passed}/7 PASSED")
