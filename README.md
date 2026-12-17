
<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:151B35,50:493B78,100:9B6B9D&height=220&section=header&text=ContentForge%20AI&fontSize=58&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Multi-Agent%20AI%20Content%20Intelligence%20Platform&descAlignY=58&descSize=18" width="100%" />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&duration=3000&pause=1000&color=9B6BFF&center=true&vCenter=true&width=750&lines=Research.+Strategy.+Writing.+Editing.+SEO.;Powered+by+CrewAI+Multi-Agent+Architecture;Automated+CI%2FCD+Deployment+Pipeline" alt="Typing SVG" />

<br/>

**An AI-powered content intelligence platform that transforms topics into structured, researched, SEO-optimized content through a collaborative team of specialized AI agents.**

<br/>

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-Visit_Website-8B5CF6?style=for-the-badge&logo=cloudflarepages&logoColor=white)](https://contentforge-ai-frontend.pages.dev/)
[![Backend API](https://img.shields.io/badge/BACKEND_API-EthioDeploy-334155?style=for-the-badge&logo=fastapi&logoColor=white)](https://contentforge-ai.ethiodeploy.xyz/)
[![GitHub](https://img.shields.io/badge/GITHUB-Repository-181717?style=for-the-badge&logo=github)](https://github.com/haniaeman2026-pixel/ContentForge-AI)

<br/>

![Python](https://img.shields.io/badge/Python-3.x-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=flat-square&logo=fastapi&logoColor=white)
![CrewAI](https://img.shields.io/badge/CrewAI-Multi--Agent-7C3AED?style=flat-square)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?style=flat-square&logo=vite&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI/CD-2088FF?style=flat-square&logo=githubactions&logoColor=white)

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Project Highlights](#-project-highlights)
- [AI Agent Architecture](#-ai-agent-architecture)
- [How It Works](#-how-it-works)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [CI/CD Pipeline](#-cicd-pipeline)
- [Live Deployment](#-live-deployment)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [Testing](#-testing)
- [Future Enhancements](#-future-enhancements)

---

## 🚀 Overview

**ContentForge AI** is an intelligent multi-agent content generation platform built using CrewAI, FastAPI, React, and Groq-powered LLM integration.

The platform uses five specialized AI agents that collaborate through a sequential workflow to research topics, develop content strategies, write articles, review quality, and optimize content for search engines.

Instead of relying on a single AI response, ContentForge AI distributes content creation responsibilities across specialized agents to produce structured and quality-focused results.

### 🎯 Problem Statement

Traditional content creation requires multiple stages of manual work:

- Researching relevant information.
- Planning content structure.
- Writing engaging articles.
- Reviewing quality and consistency.
- Optimizing content for SEO.

ContentForge AI brings these stages together in one automated multi-agent workflow.

---

## ✨ Project Highlights

| Feature | Description |
|---|---|
| Multi-Agent Intelligence | Five specialized AI agents collaborate on content generation. |
| Automated Research | Research agent analyzes the given topic. |
| Content Strategy | Develops a structured content approach. |
| AI Writing | Generates organized and readable articles. |
| Quality Review | Editor and fact-checker review generated content. |
| SEO Optimization | SEO agent improves content structure and search relevance. |
| Real-Time Workflow | Streaming support for generation progress. |
| Content Export | Export generated content through the platform. |
| REST API | FastAPI-powered backend services. |
| CI/CD Automation | GitHub Actions and automated deployment integrations. |

---

## 🤖 AI Agent Architecture

ContentForge AI uses a team of five specialized agents.

<div align="center">

| Agent | Responsibility |
|:---:|---|
| 🔍 Research Analyst | Researches the topic and gathers relevant information. |
| 🧠 Content Strategist | Creates the content direction, structure, and strategy. |
| ✍️ Content Writer | Produces the main article and written content. |
| 🛡️ Editor & Fact-Checker | Reviews clarity, consistency, quality, and factual claims. |
| 📈 SEO Specialist | Optimizes headings, keywords, structure, and SEO relevance. |

</div>

### Agent Workflow

```mermaid
flowchart TD
    A([User Topic Input]) --> B[Research Analyst]
    B --> C[Content Strategist]
    C --> D[Content Writer]
    D --> E[Editor & Fact-Checker]
    E --> F[SEO Specialist]
    F --> G[Final Optimized Content]
    G --> H([Export Content])
```

**Execution Mode:** Sequential multi-agent workflow.

Each agent receives the relevant output from the preceding stage and contributes to the final content.

---

## ⚙️ How It Works

1. **Topic Submission:** User enters a content topic.
2. **Research:** Research Analyst investigates the topic.
3. **Planning:** Content Strategist creates an outline and direction.
4. **Writing:** Content Writer generates the article.
5. **Review:** Editor & Fact-Checker reviews the generated content.
6. **SEO:** SEO Specialist optimizes the final content.
7. **Export:** User can export the generated result.

---

## 🛠️ Technology Stack

### Backend

- Python
- FastAPI
- CrewAI
- Groq API
- Uvicorn
- Pytest

### Frontend

- React
- Vite
- JavaScript
- CSS

### AI & Orchestration

- CrewAI Multi-Agent Framework
- Sequential Agent Execution
- Groq LLM Integration

### DevOps & Deployment

- Git & GitHub
- GitHub Actions
- Cloudflare Pages
- EthioDeploy
- Automated Build and Test Workflow

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    U([User]) --> FE[React + Vite Frontend]
    FE --> API[FastAPI Backend]
    API --> CREW[CrewAI Orchestrator]

    subgraph AI["Multi-Agent System"]
        R[Research Agent]
        S[Content Strategist]
        W[Content Writer]
        E[Editor & Fact-Checker]
        SEO[SEO Agent]
        R --> S --> W --> E --> SEO
    end

    CREW --> R
    SEO --> API
    API --> FE
    FE --> OUT([Final Content & Export])
```

---

## 🔄 CI/CD Pipeline

ContentForge AI includes an automated CI/CD workflow to support code validation, testing, building, and deployment.

### Continuous Integration (CI)

GitHub Actions automatically runs the configured workflow when changes are pushed or pull requests are opened.

**CI Pipeline includes:**

- Backend test execution.
- Frontend production build verification.
- Automated workflow status reporting.

### Continuous Deployment (CD)

The project uses connected deployment platforms:

| Component | Platform | Deployment |
|---|---|---|
| Frontend | Cloudflare Pages | Git-connected production deployment |
| Backend | EthioDeploy | Git-connected production deployment |
| Source Control | GitHub | Main branch |
| CI Automation | GitHub Actions | Automated tests and build |

### CI/CD Workflow

```mermaid
flowchart TD
    A[Developer Pushes Code] --> B[GitHub Repository]
    B --> C[GitHub Actions]
    C --> D[Backend Tests]
    C --> E[Frontend Build]
    D --> F{Checks Passed?}
    E --> F
    F -->|Yes| G[Deployment Integrations]
    F -->|No| H[Review & Fix Errors]
    G --> I[Cloudflare Pages]
    G --> J[EthioDeploy Backend]
    I --> K([Live Application])
    J --> K
```

### Deployment Verification

- GitHub Actions CI workflow completed successfully.
- Backend tests and frontend build checks passed.
- Frontend production deployment verified.
- Backend Git-connected deployment verified using commit `ba01aa6`.
- Live content generation and export functionality tested.

---

## 🌐 Live Deployment

<div align="center">

### Frontend Application

[![Open Frontend](https://img.shields.io/badge/OPEN_LIVE_APPLICATION-ContentForge_AI-8B5CF6?style=for-the-badge&logo=cloudflarepages&logoColor=white)](https://contentforge-ai-frontend.pages.dev/)

**https://contentforge-ai-frontend.pages.dev/**

### Backend API

[![Backend](https://img.shields.io/badge/OPEN_BACKEND_API-EthioDeploy-334155?style=for-the-badge&logo=fastapi&logoColor=white)](https://contentforge-ai.ethiodeploy.xyz/)

**https://contentforge-ai.ethiodeploy.xyz/**

### Source Code

[![GitHub Repository](https://img.shields.io/badge/VIEW_SOURCE_CODE-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/haniaeman2026-pixel/ContentForge-AI)

</div>

> **Deployment Note:** EthioDeploy has temporarily announced that its `.app` addresses are unreachable. The backend is currently accessible through its `.xyz` address.

---

## 📂 Project Structure

```text
ContentForge-AI/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   └── services/
│   │       └── crew_service.py
│   │
│   ├── tests/
│   ├── requirements.txt
│   ├── .env.example
│   └── .gitignore
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── index.html
│   └── vite.config.js
│
├── docs/
│   └── CICD_GUIDE.md
│
└── README.md
```

---

## 💻 Getting Started

Follow these instructions to run ContentForge AI locally.

### 1. Clone the Repository

```bash
git clone https://github.com/haniaeman2026-pixel/ContentForge-AI.git

cd ContentForge-AI
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create your environment file:

```powershell
Copy-Item .env.example .env
```

Configure your environment variables before starting the backend.

Run the FastAPI server:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

Backend URL:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a frontend environment file named `.env`:

```env
VITE_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 🔐 Environment Variables

Never commit API keys or private credentials to GitHub.

### Backend `.env`

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-20b
FRONTEND_ORIGIN=http://localhost:5173
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:8000
```

**Important:** Use your own valid API credentials. Keep `.env` files private and use the deployment platform's environment-variable settings for production.

---

## 🔌 API Endpoints

The FastAPI backend exposes the following application endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Root application endpoint |
| GET | `/health` | Backend health check |
| POST | `/api/generate` | Content generation |
| POST | `/api/generate/stream` | Streaming content generation |
| POST | `/api/export` | Content export |

Interactive API documentation is available at:

`/docs`

---

## 🧪 Testing

### Run Backend Tests

From the backend directory:

```bash
python -m pytest -q
```

### Run Frontend Production Build

From the frontend directory:

```bash
npm run build
```

### CI Verification

GitHub Actions automatically executes the configured backend tests and frontend build checks.

---

## 🚀 Future Enhancements

- Advanced research integrations.
- Improved source verification.
- Additional content formats.
- Enhanced analytics and reporting.
- Expanded multi-agent collaboration.
- More content customization options.

---

## 👩‍💻 Developer

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Georgia&weight=700&size=28&duration=3000&pause=1000&color=9B6BFF&center=true&vCenter=true&width=600&lines=Developed+by+Hania+Eman;AI+%26+Data+Science+Enthusiast;Building+Intelligent+AI+Solutions" alt="Developer Animation" />

<br/>

**Hania Eman**

AI & Data Science | Python Development | Machine Learning | Generative AI

<br/>

[![GitHub](https://img.shields.io/badge/GitHub-haniaeman2026--pixel-181717?style=for-the-badge&logo=github)](https://github.com/haniaeman2026-pixel)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/hania-tul-eman)

<br/>

*Designed and developed with a focus on intelligent automation, multi-agent collaboration, and modern AI engineering.*

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:151B35,50:493B78,100:9B6B9D&height=120&section=footer" width="100%" />

</div>
