# Lab Guide: Exploiting the Vulnerable Web App

## Getting Started
1. Run `./scripts/setup.sh` to install dependencies and initialize the database.
2. Start the app with `./scripts/run.sh`.
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Exploitation Steps

### 1. SQL Injection
- Go to `/search?q=`
- Try payload: `' OR '1'='1`
- Observe all users listed.

### 2. Stored XSS
- Go to `/comments`
- Submit: `<script>alert('XSS')</script>`
- Reload page, alert pops up.

### 3. Broken Authentication
- Go to `/login`
- Try default credentials: `admin/Admin123`
- Try SQLi: `' OR '1'='1` in password field

### 4. Sensitive Data Exposure
- Visit `/config` to see exposed secrets

### 5. Broken Access Control
- Visit `/admin` directly, no login required

### 6. Security Misconfiguration
- Review code: debug mode enabled

## Ethical Reminder
Never use these techniques outside this lab.
