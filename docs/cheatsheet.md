# Security Validation Cheatsheet

## Useful Commands

### curl
- Search safely: `curl "http://localhost:3000/search?q=admin"`
- Check access control: `curl -i http://localhost:3000/admin`
- Check config access: `curl -i http://localhost:3000/config`
- Review headers: `curl -I http://localhost:3000/search`

## Tips
- Validate remediations in a safe, local environment
- Prefer confirming expected defenses over replaying exploit payloads
