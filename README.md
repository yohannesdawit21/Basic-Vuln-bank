# VulnReport: Security Review Dashboard

FOR EDUCATIONAL USE ONLY. This project now serves as a remediated secure-coding lab for reviewing common web vulnerabilities and their fixes in a controlled local environment.

## Ethical Warning
- Do not deploy this application to public infrastructure.
- Do not test these attack techniques on systems you do not own or have explicit permission to assess.
- Use this project only for defensive learning, secure coding practice, and authorized security training.

## Overview
VulnReport is a Node.js + Express + SQLite training application focused on reviewing remediated findings and validating secure defaults.

## Tech Stack
- Node.js + Express
- EJS templates with express-ejs-layouts
- SQLite local database
- Tailwind CSS (CDN)
- Font Awesome icons
- Custom frontend assets in app/public/styles.css and app/public/script.js

## Included Review Modules
- Search defense
- Comment safety
- Authentication hardening
- Admin access control
- Config hygiene
- Runtime safety defaults

## Project Structure
- app/: Express app, views, static files, database
- scripts/: setup, run, and smoke-test scripts
- report/: pentest report template
- docs/: reference notes and cheatsheets

## Quick Start
1. Install prerequisites:
- Node.js 18+
- npm

2. Setup:
```bash
cd scripts
bash setup.sh
```

3. Run:
```bash
bash run.sh
```

4. Open:
- http://localhost:3000

## Scripts
From scripts/:
- bash setup.sh: install dependencies and initialize local app state
- bash run.sh: start the server (auto-handles stale process on port 3000)
- bash test.sh: smoke test endpoints only (no exploit execution)

## Default Demo Credentials
- admin / Admin123
- user / user123

## Key Routes
- /: Home dashboard
- /labs: Labs index
- /labs/1 to /labs/4: individual lab pages
- /login: Authentication review
- /search: Safe search workflow
- /comments: Safe comment workflow
- /admin: Admin-only dashboard
- /config: Admin-only security configuration

## Report Assets
- report/pentest_report.md

## Troubleshooting
- If you get EADDRINUSE on port 3000:
  - Run bash run.sh again (it now auto-cleans stale listeners).
- If UI changes do not appear:
  - Hard refresh the browser (Ctrl+Shift+R).
- If routes return Cannot GET:
  - Confirm server starts from app/server.js via scripts/run.sh.

## Disclaimer
This application is a local training project for secure coding review. It should still be treated as lab software rather than production infrastructure.
