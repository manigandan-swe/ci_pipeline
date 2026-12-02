# CI Demo: React + Vite + TypeScript

A small task-manager app used to practice a multi-stage GitHub Actions CI pipeline with free tools only.

## Quick start

```bash
npm install          # creates package-lock.json (commit it! CI uses `npm ci`)
npm run dev          # local dev server
npm run lint         # ESLint
npm run format:check # Prettier
npm run typecheck    # tsc
npm run test         # Vitest
npm run test:coverage
npm run build
```

## First-time setup

1. `npm install`, then `npm run format` (normalizes formatting), then commit `package-lock.json`.
2. Push to GitHub on `main`. The workflow in `.github/workflows/ci.yml` runs automatically.
3. Optional: protect `main` (Settings, Branches) and require the CI jobs.

See [INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md) for the stage-by-stage explanation, debugging tips and interview Q&A.
