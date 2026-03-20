# VulnLab: Cybersecurity Training Dashboard

FOR EDUCATIONAL USE ONLY. This project is intentionally vulnerable and must only be used in a controlled local lab.

## Ethical Warning
- Do not deploy this application to public infrastructure.
- Do not test these attack techniques on systems you do not own or have explicit permission to assess.
- Use this project only for defensive learning, secure coding practice, and authorized security training.

## Overview
VulnLab is a Node.js + Express + SQLite training application with a hacker-themed interface and intentionally insecure modules for hands-on practice.

## Tech Stack
- Node.js + Express
- EJS templates with express-ejs-layouts
- SQLite local database
- Tailwind CSS (CDN)
- Font Awesome icons
- Custom frontend assets in app/public/styles.css and app/public/script.js

## Included Lab Modules
- SQL Injection: search workflow
- Stored XSS: comments workflow
- Broken Authentication: login workflow
- Broken Access Control: admin workflow
- Sensitive Data Exposure: config workflow
- Security Misconfiguration: debug-style behavior and exposed details

## Project Structure
- app/: Express app, views, static files, database
- scripts/: setup, run, and smoke-test scripts
- pocs/: proof-of-concept payload examples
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

## Default Training Credentials
- admin / Admin123
- user / user123

## Key Routes
- /: Home dashboard
- /labs: Labs index
- /labs/1 to /labs/4: individual lab pages
- /login: Broken Authentication lab
- /search: SQL Injection lab
- /comments: Stored XSS lab
- /admin: Broken Access Control lab
- /config: Sensitive Data Exposure lab

## PoC and Report Assets
- pocs/sqli.txt
- pocs/xss.txt
- pocs/auth-bypass.md
- report/pentest_report.md

## Troubleshooting
- If you get EADDRINUSE on port 3000:
  - Run bash run.sh again (it now auto-cleans stale listeners).
- If UI changes do not appear:
  - Hard refresh the browser (Ctrl+Shift+R).
- If routes return Cannot GET:
  - Confirm server starts from app/server.js via scripts/run.sh.

## Disclaimer
This application intentionally violates secure coding practices. It is designed for training only and should never be treated as production-ready software.
