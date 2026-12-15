# CI/CD Implementation Guide — Your Assignment

This repository is deliberately delivered without a completed CI/CD workflow. Implement the pipeline yourself and document screenshots/results.

## Phase 1 — Git and GitHub
1. Create a GitHub repository named `ContentForge-AI-Multi-Agent-Content-Platform`.
2. Do not upload `.env`, `.venv`, `node_modules`, or API keys.
3. Push the starter project to the `main` branch.
4. Create a feature branch for the workflow, e.g. `feature/github-actions-ci`.

## Phase 2 — Continuous Integration
Create `.github/workflows/ci.yml`.

Your workflow should:
- Trigger on `pull_request` to `main` and pushes to `main`.
- Use a supported Python version and Node.js version.
- Install backend requirements.
- Run `pytest -q` from `backend`.
- Run `npm ci` and `npm run build` from `frontend`.
- Use separate backend and frontend jobs if you want clearer reporting.
- Use dependency caching where appropriate.

Success criterion: GitHub Actions shows green checks for both backend tests and frontend build.

## Phase 3 — Approval gates
1. Open GitHub repository Settings → Branches (or Rules → Rulesets).
2. Add a rule for `main`.
3. Require a pull request before merging.
4. Require the CI status checks to pass.
5. Prevent bypassing the checks where your repository plan/settings permit.

Test this by introducing a deliberate failing test on a feature branch. Confirm the PR check fails and cannot be merged while the required check is failing. Revert the test afterward.

## Phase 4 — Continuous Deployment
Recommended hosting split:
- Frontend: Vercel, root directory `frontend`, build command `npm run build`, output directory `dist`.
- Backend: Render Web Service, root directory `backend`, build command `pip install -r requirements.txt`, start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

Set backend environment variables in Render:
- `GROQ_API_KEY`
- `GROQ_MODEL`
- `FRONTEND_ORIGIN` (your deployed Vercel URL)

Set frontend environment variable in Vercel:
- `VITE_API_URL` (your deployed backend base URL)

Configure deployment to happen only after approved changes reach `main` and CI succeeds. You can use hosting-provider Git integration with protected `main`, or a deployment job in GitHub Actions. Avoid deploying unreviewed pull requests.

## Phase 5 — Evidence for submission
Capture:
1. GitHub Actions successful workflow run.
2. Backend pytest summary.
3. Frontend production build success.
4. Branch protection / required checks configuration.
5. Pull request showing checks passed before merge.
6. Live frontend and backend health endpoint.
7. A short README section explaining your CI/CD flow.

## Security checklist
- Never commit `.env`.
- Use GitHub Actions Secrets for workflow credentials.
- Use hosting environment variables for runtime API keys.
- Use least-privilege deployment tokens.
- Do not print secrets in workflow logs.

## Suggested workflow logic
Pull request / push → install dependencies → backend tests + frontend build → required checks → approved merge to main → deploy frontend and backend.

Do not treat a green build as proof that live AI generation works: separately test the deployed `/health` endpoint and one end-to-end generation using a valid API key.
