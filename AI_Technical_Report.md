# CareerVista – AI/ML Technical Report

## 1. Overview

CareerVista integrates Artificial Intelligence and Machine Learning across four core modules to automate and enhance the campus placement process:

| # | AI Module | Purpose |
|---|-----------|---------|
| 1 | **Placement Probability Prediction** | Predicts a student's chance of getting placed using a trained ML model |
| 2 | **AI Resume Parsing & Job Matching** | Extracts skills from resumes and computes a match score against job descriptions |
| 3 | **AI Test/Question Generation** | Auto-generates aptitude and interview questions based on job role or admin prompt |
| 4 | **AI-Powered Interview System** | Conducts AI-driven mock interviews with voice recognition support |

---

## 2. Technology Stack & Libraries

### 2.1 ML Microservice (Python – Flask)

| Library | Version | Purpose |
|---------|---------|---------|
| `Flask` | latest | Lightweight web framework serving ML API endpoints |
| `Flask-CORS` | latest | Enables Cross-Origin requests from the React frontend |
| `scikit-learn` | latest | Machine Learning – `RandomForestRegressor`, `CountVectorizer`, `cosine_similarity` |
| `spaCy` | latest | Natural Language Processing – Named Entity Recognition (NER), text analysis |
| `en_core_web_sm` | — | spaCy's small English NLP model for entity extraction |
| `pypdf` (PdfReader) | latest | PDF text extraction from uploaded resumes |
| `pandas` | latest | Data manipulation for training dataset creation |
| `NumPy` | latest | Numerical computations, feature vector preparation |
| `joblib` | latest | Model serialization – save/load `.pkl` model files |
| `python-dotenv` | latest | Environment variable management |

### 2.2 Backend (Node.js – Express)

| Library | Purpose |
|---------|---------|
| `axios` | HTTP client to call the Python ML microservice |
| `express` | REST API framework |
| `mongoose` | MongoDB ODM for storing predictions, scores, and applications |
| `multer` | File upload handling (resumes) |

### 2.3 Frontend (React.js)

| Library/API | Purpose |
|-------------|---------|
| `fetch` API | Direct calls to ML microservice for resume analysis |
| `axios` (via `api` util) | Calls to backend which proxies to ML service |
| `Web Speech API` | Browser-native voice recognition for AI interview |
| `framer-motion` | Animated UI transitions during assessment steps |

---

## 3. AI Modules – Detailed Technical Breakdown

### 3.1 Placement Probability Prediction

**Algorithm:** Random Forest Regressor (Ensemble Learning)

**How it works:**

1. **Training Phase** (`train_model()` in `ml-service/app.py`)
   - Generates 500 synthetic training samples with features: CGPA, Aptitude Score, Year, Skills Count, Applications Count
   - Target variable (Placement Probability) is computed as a weighted sum:
     ```
     probability = CGPA×5 + AptitudeScore×0.3 + Year×2 + SkillsCount×1.5 + ApplicationsCount×1 + noise
     ```
   - Trains a `RandomForestRegressor` with 100 estimators, max depth 10
   - Saves the trained model as `placement_model.pkl` using `joblib`

2. **Prediction Phase** (`/api/predict` endpoint)
   - Receives student features as JSON
   - Loads the pre-trained model from `.pkl` file
   - Returns a probability score (0–100%)

3. **Integration Flow:**
   ```
   Frontend (Student Dashboard)
     → Backend POST /api/students/:id/predict
       → ML Service POST http://localhost:5001/api/predict
         → RandomForestRegressor.predict()
       ← Returns probability score
     ← Saves to student.placementProbability in MongoDB
   ```

**Key Functions:**
| Function | File | Purpose |
|----------|------|---------|
| `train_model()` | `ml-service/app.py` | Trains and saves the RF model |
| `load_model()` | `ml-service/app.py` | Loads existing model or triggers training |
| `predict()` | `ml-service/app.py` | API endpoint for predictions |
| `POST /:id/predict` | `backend/routes/students.js` | Proxies prediction request to ML service |

---

### 3.2 AI Resume Parsing & Job Matching

**Algorithms:** NLP (spaCy NER) + Cosine Similarity (Bag-of-Words)

**How it works:**

1. **PDF Text Extraction** (`extract_text_from_pdf()`)
   - Uses `pypdf.PdfReader` to extract raw text from uploaded PDF resumes

2. **Resume Parsing** (`parse_resume()`)
   - Loads the spaCy `en_core_web_sm` model
   - Performs Named Entity Recognition (NER) to identify organizations, names, etc.
   - Matches resume text against a predefined keyword list of 20 tech skills (Python, Java, React, Docker, AWS, etc.)
   - Returns: detected skills, entities, and a text summary

3. **Job Matching** (`match_resume_to_job()`)
   - Uses `CountVectorizer` to convert resume text and job description into Bag-of-Words vectors
   - Computes `cosine_similarity` between the two vectors
   - Returns a match percentage (0–100%)

4. **Integration Flow:**
   ```
   Frontend (JobApplicationProcess.js – Step 1)
     → Direct POST to http://localhost:5001/api/resume/parse-and-match
       (sends resume PDF + job description as multipart form data)
     ← Returns: match_score, parsed_data (skills, entities, summary)
     → Displays AI Match Score bar + detected skill tags in UI
   ```

**Key Functions:**
| Function | File | Purpose |
|----------|------|---------|
| `extract_text_from_pdf()` | `ml-service/app.py` | Extracts text from PDF |
| `parse_resume()` | `ml-service/app.py` | NLP-based skill and entity extraction |
| `match_resume_to_job()` | `ml-service/app.py` | Cosine similarity scoring |
| `resume_parse_and_match()` | `ml-service/app.py` | Combined API endpoint |
| `handleResumeUpload()` | `frontend/.../JobApplicationProcess.js` | Frontend upload + display logic |

---

### 3.3 AI Test/Question Generation

**Technique:** Keyword-Matched Question Bank Selection with Randomization

**How it works:**

1. **Question Bank** (defined in `ml-service/app.py`)
   - Contains categorized questions across 8 topics:
     - `python`, `react`, `javascript`, `java`, `sql` – Technical MCQs
     - `hr` – Behavioral/HR questions
     - `general`, `math` – General aptitude
   - Each question has: text, options, correct answer index, type (aptitude/technical/hr)

2. **Question Generation** (`/api/generate-questions` endpoint)
   - Accepts a `prompt` (from Admin AI Test Builder) or `title`/`skills` (from job posting)
   - Matches input keywords against question bank categories
   - Selects up to **10 aptitude MCQs** (shuffled, deduplicated)
   - Selects **3 technical + 2 HR interview questions**
   - Falls back to `general` + `math` if no category matches

3. **Two Integration Paths:**

   **Path A – Admin AI Test Builder:**
   ```
   Admin Dashboard (AI Test Builder input)
     → Backend POST /api/tests/generate
       → ML Service POST http://localhost:5001/api/generate-questions
       ← Returns aptitude questions
     → Creates a new Test document in MongoDB
     ← Test appears on Student Tests tab
   ```

   **Path B – Job Application Assessment:**
   ```
   JobApplicationProcess.js (Step 2)
     → Backend POST /api/jobs/:id/generate-assessment
       → ML Service POST http://localhost:5001/api/generate-questions
       ← Returns aptitude + interview questions
     → Renders AI-generated MCQ test in the application flow
   ```

**Key Functions:**
| Function | File | Purpose |
|----------|------|---------|
| `generate_questions()` | `ml-service/app.py` | Core question generation logic |
| `QUESTION_BANK` | `ml-service/app.py` | Categorized question database |
| `POST /tests/generate` | `backend/routes/tests.js` | Admin test creation endpoint |
| `POST /jobs/:id/generate-assessment` | `backend/routes/jobs.js` | Job-specific assessment endpoint |
| `handleGenerateTest()` | `frontend/.../AdminDashboard.js` | Admin UI for AI test builder |

---

### 3.4 AI-Powered Interview System

**Technologies:** Web Speech API (Browser-native) + Question Bank

**How it works:**

1. **Question Selection** (from Step 3.3 pipeline)
   - Technical questions are selected based on job role keywords
   - HR/Behavioral questions are randomly selected from the HR pool
   - Mix of 3 technical + 2 HR questions served to student

2. **Voice Recognition** (`startListening()` in `JobApplicationProcess.js`)
   - Uses the browser-native `Web Speech API` (`SpeechRecognition`)
   - Configured for English (`en-US`), single result mode
   - Transcribed speech is appended to the text response field
   - Supports both voice input and typed answers

3. **Scoring** (in `handleInterviewSubmit()`)
   - Interview responses are collected and submitted with the application
   - Combined scores (Resume + Aptitude + Interview) determine application ranking

4. **Interview Data Model** (MongoDB – `Interview` schema)
   - Stores: studentId, responses (question, voiceRecording, textResponse, duration), status, scores

5. **Integration Flow:**
   ```
   Frontend (JobApplicationProcess.js – Step 3)
     → Displays AI-generated interview questions (from Step 3.3)
     → Student answers via typing or Web Speech API (🎤 button)
     → On submit: POST /api/jobs/:id/apply
       (sends resumeScore, aptitudeScore, interviewScore, interviewAnswers)
     → Application stored with AI assessment scores in MongoDB
   ```

**Key Functions:**
| Function | File | Purpose |
|----------|------|---------|
| `startListening()` | `frontend/.../JobApplicationProcess.js` | Initializes speech recognition |
| `handleInterviewSubmit()` | `frontend/.../JobApplicationProcess.js` | Submits scores + answers |
| `POST /:interviewId/response` | `backend/routes/interviews.js` | Saves individual responses |
| `POST /:interviewId/submit` | `backend/routes/interviews.js` | Marks interview as complete |
| `POST /:interviewId/evaluate` | `backend/routes/interviews.js` | Admin scoring endpoint |

---

## 4. Complete System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React.js)                       │
│                                                                  │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────────┐ │
│  │ Admin Panel  │  │ Student      │  │ Job Application Process │ │
│  │ AI Test      │  │ Dashboard    │  │ Step 1: Resume Upload   │ │
│  │ Builder      │  │ Prediction   │  │ Step 2: AI Aptitude     │ │
│  │              │  │ Button       │  │ Step 3: AI Interview    │ │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬──────────────┘ │
│         │                 │                      │                │
└─────────┼─────────────────┼──────────────────────┼────────────────┘
          │                 │                      │
          ▼                 ▼                      ▼
┌──────────────────────────────────────────────────────────────────┐
│                   BACKEND (Node.js + Express)                    │
│                        Port: 5002                                │
│                                                                  │
│  /api/tests/generate  │ /api/students/:id/predict                │
│  /api/jobs/:id/       │ /api/interviews/*                        │
│  generate-assessment  │                                          │
│                                                                  │
│  ┌──────────────────┐                                            │
│  │  MongoDB (Atlas)  │ ← Stores: Students, Jobs, Tests,         │
│  │                   │   Interviews, Companies, Applications     │
│  └──────────────────┘                                            │
└─────────────────────┬────────────────────────────────────────────┘
                      │ axios HTTP calls
                      ▼
┌──────────────────────────────────────────────────────────────────┐
│              ML MICROSERVICE (Python + Flask)                    │
│                        Port: 5001                                │
│                                                                  │
│  Endpoints:                                                      │
│  ├── GET  /api/health            → Health check                  │
│  ├── POST /api/predict           → Placement prediction (RF)     │
│  ├── POST /api/retrain           → Retrain model                 │
│  ├── POST /api/resume/parse-and-match → NLP resume analysis      │
│  └── POST /api/generate-questions    → Question generation       │
│                                                                  │
│  Model File: placement_model.pkl (RandomForestRegressor)         │
│  NLP Model:  en_core_web_sm (spaCy)                              │
└──────────────────────────────────────────────────────────────────┘
```

---

## 5. API Endpoints Summary

| Method | Endpoint | Service | AI Function |
|--------|----------|---------|-------------|
| `POST` | `/api/predict` | ML Service | Placement probability prediction |
| `POST` | `/api/retrain` | ML Service | Retrain Random Forest model |
| `POST` | `/api/resume/parse-and-match` | ML Service | Resume NLP parsing + cosine matching |
| `POST` | `/api/generate-questions` | ML Service | AI question generation |
| `GET` | `/api/health` | ML Service | Service health check |
| `POST` | `/api/students/:id/predict` | Backend | Proxy to ML prediction |
| `POST` | `/api/tests/generate` | Backend | AI test creation (Admin) |
| `POST` | `/api/jobs/:id/generate-assessment` | Backend | Job-specific AI assessment |
| `POST` | `/api/jobs/:id/apply` | Backend | Submit AI assessment scores |

---

## 6. Data Flow – Complete Job Application with AI

```
Student clicks "Apply" on a Job
        │
        ▼
┌─── STEP 1: AI Resume Analysis ───┐
│ Upload PDF → ML Service           │
│ pypdf extracts text               │
│ spaCy NER detects skills          │
│ CountVectorizer + cosine_similarity│
│ → Resume Match Score (0-100%)     │
└───────────────┬───────────────────┘
                │
                ▼
┌─── STEP 2: AI Aptitude Test ─────┐
│ ML Service generates MCQs         │
│ based on job title/skills          │
│ Student answers 10 questions       │
│ Auto-graded → Aptitude Score       │
└───────────────┬───────────────────┘
                │
                ▼
┌─── STEP 3: AI Mock Interview ────┐
│ ML Service generates questions     │
│ (3 Technical + 2 HR)              │
│ Student answers via text or voice  │
│ Web Speech API transcribes audio   │
│ → Interview Score                  │
└───────────────┬───────────────────┘
                │
                ▼
┌─── FINAL: Application Submitted ─┐
│ Scores saved to MongoDB:          │
│  • resumeScore                    │
│  • aptitudeScore                  │
│  • interviewScore                 │
│  • Total = sum of all three       │
│ Application status: PENDING       │
│ Recruiter/Admin reviews scores    │
└───────────────────────────────────┘
```

---

## 7. File Reference

| File | Location | Role |
|------|----------|------|
| `app.py` | `ml-service/` | Core ML service – all AI logic |
| `placement_model.pkl` | `ml-service/` | Serialized Random Forest model |
| `requirements.txt` | `ml-service/` | Python dependencies |
| `students.js` | `backend/routes/` | Prediction proxy route |
| `tests.js` | `backend/routes/` | AI test generation route |
| `jobs.js` | `backend/routes/` | AI assessment + application routes |
| `interviews.js` | `backend/routes/` | Interview management routes |
| `JobApplicationProcess.js` | `frontend/src/components/jobs/` | 3-step AI assessment UI |
| `AdminDashboard.js` | `frontend/src/components/admin/` | AI Test Builder UI |
