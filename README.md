# Intelligent Talent Acquisition System

A modern, multi-agent AI recruiting platform built with React, FastAPI, PostgreSQL, and Google's Agentic Development Kit (ADK). This tool streamlines pipeline sourcing, automatically scans resumes using NLP (SentenceTransformers), and deploys autonomous chat agents to engage candidates live.

## System Architecture

```text
               +---------------------------+
               |      React Frontend       |
               | (Vite, Axios Interceptor) |
               +-------------+-------------+
                             |  JWT REST APIs
                             v
               +---------------------------+
               |     FastAPI Backend       |
               |  (Router, Auth, Models)   |
               +-------------+-------------+
                             |
             +---------------+---------------+
             |                               |
    +--------v--------+             +--------v--------+
    | PostgreSQL DB   |             | Google ADK      |
    | (SQLAlchemy)    |             | (Gemini Flash)  |
    +-----------------+             +-----------------+
             |                               |
             |                       +-------v-------+
    +--------v--------+              |  Sub-Agents   |
    |  pdfplumber /   |              | - Sourcing    |
    |  sci-kit learn  |              | - Screening   |
    +-----------------+              | - Scheduling  |
                                     +---------------+
```

## Features Complete (14)
1. **JWT Authentication**: Encrypted, role-based private routes for Candidates & HR.
2. **PostgreSQL Relational Tracking**: Full 6-model schema linking jobs, applications, and interviews.
3. **Automated Resume Parsing**: Built-in Python NLP extracting key entities using `pdfplumber` and `spaCy`.
4. **Algorithmic Match Scoring**: Leverages `SentenceTransformer(all-MiniLM-L6-v2)` for semantic similarity.
5. **Multi-Agent Sourcing**: ADK Sourcing agent dynamically reviews pipeline metrics.
6. **Multi-Agent Screening**: ADK Screening agent parses Top Candidates based on database tool connections.
7. **Automated Live Scheduling**: Shortlisting organically triggers timezone-aware interview slot assignments.
8. **HR Analytics View**: Live metrics, demand skills calculation, and pipeline health statuses.
9. **Interactive UI Candidate Filters**: Natively filter applications by high-score matching and names.
10. **Application Notification Bell**: Red-dot tracking overlay alerting candidates exactly when they are shortlisted.
11. **Comprehensive Profile Profiles**: Manage core candidate skills parameters natively without uploading resumes.
12. **Global Frontend Error Interceptors**: Graceful try-catches tracking down exact API points of failure.
13. **Global Backend Exception Handlers**: Hardened API protecting unhandled crashes globally.
14. **Local Localhost DB Constraints**: Operates wholly independently of Docker, scaling flawlessly on typical Windows systems.

## Demo Credentials
To explore the E2E Seeded Database, log in at `http://localhost:3000`:
- **HR Access**: `hr@company.com` / `pass123`
- **Candidate 1**: `arjun@gmail.com` / `pass123`
- **Candidate 2**: `sneha@gmail.com` / `pass123`

## Quick Start Setup

1. **Activate Environment**:
   ```bash
   cd backend
   .\venv\Scripts\activate
   ```
2. **Start Backend**:
   ```bash
   uvicorn api.main:app --reload --port 5000
   ```
3. **Start Frontend**:
   ```bash
   cd frontend
   npm run dev
   # Server runs at http://localhost:3000
   ```

## API Endpoints Table

| Route                      | Method | Authentication | Description |
|----------------------------|--------|----------------|-------------|
| `/api/auth/login`          | POST   | Public         | Return valid JWT tokens & roles. |
| `/api/auth/register`       | POST   | Public         | Hash bcrypt passwords and build users. |
| `/api/jobs/`               | GET    | Public         | Stream active position requisitions. |
| `/api/jobs/`               | POST   | HR Only        | Insert new database Job records. |
| `/api/candidates/apply`    | POST   | Candidate      | Run models against JD producing match_score. |
| `/api/candidates/shortlist`| POST   | HR Only        | Flips applicant state & issues scheduled timeslot. |
| `/api/analytics/`          | GET    | HR Only        | Streams global counts and calculated metrics. |
| `/api/chat/hr`             | POST   | HR Only        | Interacts dynamically with the TA Coordinator. |

## Tech Stack
- Frontend: `React 18`, `Vite`, Vanilla CSS
- Backend: `FastAPI`, `Uvicorn`, `Pydantic`
- Database Layer: `PostgreSQL`, `SQLAlchemy`, `psycopg2-binary`
- AI/Data: `google-adk`, `pdfplumber`, `spacy`, `sentence-transformers`, `scikit-learn`
- Auth: `passlib(bcrypt)`, `python-jose`

*Developed efficiently using Google Antigravity Advanced Agentic AI!*
