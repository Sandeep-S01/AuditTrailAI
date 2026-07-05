# Contributing

## Workflow

1. Create a branch from `main`.
2. Keep changes focused and small enough to review safely.
3. Run the full verification suite before opening a pull request.
4. Open a PR using the repository template.

## Local Setup

1. Copy `.env.example` to `.env`.
2. Install dependencies with `npm install`.
3. Start the app with `npm run dev`.

## Required Verification

Run these commands before pushing:

```bash
npm run lint
node --test src/lib/env.test.ts src/lib/ui-feedback.test.ts src/lib/dashboard-data.test.ts src/lib/dashboard-ui.test.ts src/lib/api-guards.test.ts src/lib/security.test.ts
npm run build
```

## Pull Request Expectations

- Include a short summary of user-facing and technical changes.
- Mention any environment or schema implications.
- Include screenshots for meaningful UI changes.
- Do not merge with failing CI.

## Branch Naming

Use clear names such as:

- `feat/dashboard-redesign`
- `fix/keys-page-query`
- `chore/repo-hygiene`
