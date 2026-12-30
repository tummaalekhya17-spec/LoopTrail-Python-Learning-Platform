# LoopTrail — Python Learning Platform

An interactive, full-stack Python education platform for engineering students and fresh graduates. Learn concepts, run Python in the browser, practise one question at a time, revise mistakes and prepare for technical interviews.

**Live demo:** [Open LoopTrail](https://looptrail-python-practice.mysticpixie4096.chatgpt.site)

![LoopTrail visual identity](public/cinematic-hero.webp)

## Features

- Complete 30-part curriculum map: 304 syllabus topics, 111 published lessons, and 32 practice sets (960 exercises).
- Concept explanations, examples, dry runs, guided practice, quizzes and three difficulty levels.
- Browser-based Python runtime (Pyodide) in isolated workers with execution time limits, input and output checks.
- Python Tutor: API-free, rule-based explanations, contextual hints, error analysis, screenshot text extraction and voice input where supported.
- Python visualizer, intelligent debugger, mistake analysis, 1/3/7-day smart revision and prerequisite-aware mixed practice.
- Independent email/password registration, persistent sessions, sign-out, guest mode, account-specific progress and cross-device submission synchronization.
- DSA, Python projects, company-style placement practice and timed interview simulations.
- Responsive learning workspace, cinematic introduction and cursor-following lighting.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, CSS, Next-compatible routing via Vinext |
| Backend | Cloudflare Workers, server-side route handlers |
| Database | Cloudflare D1 (SQLite), Drizzle ORM |
| Python execution | Pyodide, WebAssembly, Web Workers |
| Security | Salted scrypt password hashes, hashed session tokens, secure HTTP-only cookies, rate limiting and origin checks |
| Build tooling | Vite, Vinext, Wrangler, npm |

## Run locally (Windows, macOS, Linux)

Install Node.js **22.13 or newer** and Git. Use a terminal inside the extracted project folder:

```sh
npm run install:ci
npm run build
npm run db:setup
npm start -- --port 8787
```

Open **http://localhost:8787**. Keep the terminal running. Use localhost rather than a remote HTTP address because authentication uses secure cookies. For a production deployment, use HTTPS.

On Windows, double-click `Start-LoopTrail.cmd` to install, build, initialize the local database, and start the app. The first run can take several minutes. The setup uses a migration ledger and does not delete existing local data. Subsequent runs can use `npm start -- --port 8787` directly.

The local database lives in ignored `.wrangler/state/`. Create a fresh LoopTrail account or continue as guest. The published website's user accounts, history and records are not included in this repository.

## Project structure

```text
app/                 Pages, curriculum, tutor, learning logic and API routes
app/api/             Auth, progress, review and assessment endpoints
components/          Reusable UI components
db/                  Database schema and database access
drizzle/             Database migrations (schema only)
public/              Branding assets and browser Python runtime
scripts/             Build, local setup and test utilities
tests/               Learning model and authentication API regression tests
worker/              Cloudflare Worker entry point
```

## Verify

```sh
npm run test:learning
npm run build
npm run test:integration
```

The integration test uses a temporary in-memory test database; it does not access production user data. Regression coverage includes registration, automatic login, syllabus redirect, sign-out, account isolation, guest mode, saved progress, review event synchronization and interview persistence. The learning tests cover spaced revision, deduplication, prerequisite selection, interview timing and progressive hints.

## Hosting and configuration

The live demo is hosted on ChatGPT Sites, while the application itself uses its own email/password account system, not ChatGPT login. Local execution requires no paid AI service or external database credentials. The repository contains a local binding placeholder, not the deployed instance's identifier.

For independent production hosting, provision a Cloudflare D1 database, apply all migrations from `drizzle/`, bind it as `DB`, configure the production Worker and static assets from the build output, and use HTTPS. Do not deploy with the local placeholder database ID. Never commit credentials, D1 exports, personal data or private deployment configuration. The existing demo and any separate deployment use independent account databases.

## Known limitations

- Google OAuth, email verification and password recovery are not connected; the UI communicates this explicitly.
- Tutor is rule-based, not a general-purpose generative AI; voice and OCR depend on browser/library support and may need internet connectivity.
- Cross-device review retrieval currently loads the latest 2,000 recorded events; the guest mode uses local storage.
- Some curriculum subtopics are roadmap entries rather than separate published interactive lessons.
- Tests exercise local functionality; separate physical-device and independent production deployment testing are still recommended.

## Portfolio

**Developer:** Tumma Alekhya

Third-party notices are retained in `vendor/`, `scripts/vite/`, `public/inter-LICENSE.txt` and `public/python/NOTICE.txt`. The included Pyodide/CPython runtime is subject to its upstream licenses. No blanket license is granted for the entire project by this export.
