# ContentForge AI
**Multi-Agent Research & Content Intelligence Platform**

ContentForge AI turns a topic into a structured research brief, content strategy, article, editorial review, and SEO package using five CrewAI agents.

## Stack
- Backend: Python, FastAPI, CrewAI, Groq GPT-OSS
- Frontend: React, Vite, plain CSS
- Reports: Markdown export (PDF-ready report endpoint can be added)
- Tests: pytest

## Requirements
- Python 3.10–3.13 recommended
- Node.js 20+
- Groq API key

## 1. Configure the backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```
Open `backend/.env` and add your Groq API key:
```env
GROQ_API_KEY=your_key_here
GROQ_MODEL=openai/gpt-oss-20b
```

## 2. Start the backend
```powershell
uvicorn app.main:app --reload --port 8000
```
API docs: http://127.0.0.1:8000/docs

## 3. Start the frontend (new terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

## 4. Run backend tests
```powershell
cd backend
pytest -q
```
Tests use a mocked generation service and do not require a live Groq key.

## Application workflow
1. Enter a topic and optional audience, tone, and article length.
2. The five-agent CrewAI crew runs sequentially:
   Research → Strategy → Writing → Editorial Review → SEO.
3. The UI displays the final article, research brief, review, and SEO metadata.
4. Download the complete result as a Markdown report.

## CI/CD assignment — intentionally left for you
The project does **not** include a completed GitHub Actions workflow. Your task is to implement it.

Suggested milestones:
1. Create a GitHub repository and push this project.
2. Add a workflow under `.github/workflows/ci.yml`.
3. Configure backend dependency installation and `pytest`.
4. Configure frontend `npm ci` and `npm run build`.
5. Add branch protection so `main` requires successful checks.
6. Add deployment after approved changes pass CI.
7. Store deployment credentials and API keys in GitHub/hosting secrets, never in source code.

See `docs/CICD_GUIDE.md` for a step-by-step implementation plan.

## Important research note
The Research Agent uses a web-search tool and should include source URLs in its research output. The Editor is instructed to flag unsupported claims rather than invent evidence. Always independently verify high-stakes claims before publication.

## CI/CD Deployment Verification

Automated testing and deployment pipeline verified.
