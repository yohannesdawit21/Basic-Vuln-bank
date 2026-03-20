# Authentication Bypass Steps

## Goal
Log in as any user without knowing the password.

## Steps
1. Go to `/login` page.
2. Enter username: `admin` and password: `Admin123` (default credentials).
3. Try SQL injection in password field:
   - Username: `admin`
   - Password: `' OR '1'='1`
4. If successful, you will be logged in as admin.

## Ethical Reminder
Do NOT use these techniques outside this lab.
