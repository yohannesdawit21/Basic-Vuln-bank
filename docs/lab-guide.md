# Lab Guide: Verifying the Remediated Web App

## Getting Started
1. Run `./scripts/setup.sh` to install dependencies and initialize the database.
2. Start the app with `./scripts/run.sh`.
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Verification Steps

### 1. Search Safety
- Go to `/search`
- Search for `admin` and confirm the expected user appears
- Search with input such as `' OR '1'='1` and confirm it does not bypass the query or return extra users
- Expected result: the page should show `No results found.` for that payload

#### Teaching Example: Before and After

Vulnerable pattern:

```js
const q = req.query.q || '';
db.all(`SELECT username FROM users WHERE username LIKE '%${q}%'`, callback);
```

Why it was unsafe:
- User input was inserted directly into the SQL string
- A payload like `' OR '1'='1` could change the meaning of the query

Safer pattern:

```js
const q = String(req.query.q || '').trim();
const safeLike = `%${q.replace(/[%_\\]/g, '\\$&')}%`;
db.all(
  "SELECT username FROM users WHERE username LIKE ? ESCAPE '\\' ORDER BY username",
  [safeLike],
  callback
);
```

Why it is safer:
- The SQL statement stays fixed
- User input is passed as data instead of executable query text
- Wildcard characters are escaped so matching stays predictable

### 2. Comment Safety
- Go to `/comments`
- Submit markup such as `<script>alert('XSS')</script>`
- Reload the page and confirm the text is displayed harmlessly instead of executing

### 3. Authentication
- Go to `/login`
- Sign in with `admin/Admin123` or `user/user123`
- Confirm invalid credentials are rejected

### 4. Access Control
- While logged out, visit `/admin` and confirm access is denied
- Log in as `user` and confirm `/admin` and `/config` remain denied
- Log in as `admin` and confirm both routes are available

### 5. Configuration Exposure
- Visit `/config` as an admin
- Confirm only non-secret operational settings are displayed

### 6. Runtime Defaults
- Confirm the app no longer advertises development-style behavior in the UI
- Optionally inspect response headers to verify `X-Powered-By` is not present

## Ethical Reminder
Use these checks only in this local lab environment or other systems you are explicitly authorized to assess.
