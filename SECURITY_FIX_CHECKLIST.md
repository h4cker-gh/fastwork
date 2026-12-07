# Fastwork Security Fix Checklist

Use this checklist to track the remediation of security vulnerabilities identified in the assessment.

---

## 🚨 Critical Issues (Fix Within 24 Hours)

### JWT Secret Rotation

- [ ] Generate new secure secret
  ```bash
  node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
  ```
- [ ] Update `apps/api/.env` with new secret
- [ ] Add session versioning to JWT tokens
- [ ] Invalidate all existing sessions
- [ ] Test login flow with new secret
- [ ] Update `.env.example` with secure secret generation instructions

---

## 🔴 High Priority (Fix Within 1 Week)

### Rate Limiting Implementation

#### Authentication Endpoints
- [ ] Install express-rate-limit: `npm install express-rate-limit`
- [ ] Create rate limiter middleware: `apps/api/src/middleware/rate-limiter.ts`
- [ ] Apply rate limiting to `/api/auth/login`
- [ ] Apply rate limiting to `/api/auth/register`
- [ ] Implement progressive delays for failed attempts
- [ ] Test rate limiting with 20+ rapid requests

#### Public Profile Endpoint
- [ ] Add rate limiting to `/api/users/:id`
- [ ] Log rate limit violations
- [ ] Implement IP-based tracking

---

## 🟠 Medium Priority (Fix Within 2 Weeks)

### XSS Prevention

- [ ] Add DOMPurify to frontend: `npm install dompurify`
- [ ] Sanitize profile bio field
- [ ] Sanitize skills field
- [ ] Sanitize project descriptions
- [ ] Add Content-Security-Policy headers
- [ ] Test with XSS payloads

### Error Handling

- [ ] Sanitize error objects before logging
- [ ] Remove stack traces in production
- [ ] Add structured logging
- [ ] Implement PII redaction in logs

### Security Headers

- [ ] Add Permissions-Policy header
- [ ] Add Cross-Origin-Opener-Policy header
- [ ] Add Cross-Origin-Embedder-Policy header
- [ ] Configure Content-Security-Policy with nonce
- [ ] Test headers with curl

---

## 🟡 Low Priority (Fix Within 1 Month)

### Input Validation

- [ ] Add maximum length validation to all string inputs
- [ ] Add minimum value validation for numeric fields
- [ ] Implement rate limiting on all API endpoints
- [ ] Add request body size limits

### Monitoring & Logging

- [ ] Implement structured logging (Winston/Pino)
- [ ] Add security event logging
- [ ] Configure alerting for suspicious patterns
- [ ] Create security dashboard

### Cookie Security

- [ ] Add `partitioned` attribute to session cookie
- [ ] Set `secure: true` in production
- [ ] Consider `SameSite=Strict` instead of `Lax`

---

## Testing Checklist

### After Each Fix

- [ ] Run PoC scripts to verify fix
- [ ] Test authentication flow
- [ ] Test authorization flow
- [ ] Test input validation
- [ ] Test error handling

### Final Verification

- [ ] JWT secret is rotated
- [ ] Rate limiting is active
- [ ] XSS payloads are sanitized
- [ ] Error logs don't expose sensitive data
- [ ] Security headers are present
- [ ] All tests pass

---

## Verification Commands

### JWT Secret Rotation

```bash
node poc-jwt-forgery.js
```

**Before fix**: Tokens are valid  
**After fix**: Tokens should be invalid (session version mismatch)

### Rate Limiting

```bash
for i in {1..20}; do
  curl -s -X POST http://localhost:3333/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}'
done
```

**Before fix**: All 20 requests succeed  
**After fix**: After ~10 requests, should get 429 Too Many Requests

### XSS Prevention

```bash
curl -X POST http://localhost:3333/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"xss@test.com","password":"pass","passwordConfirmation":"pass","bio":"<script>alert(1)</script>"}'
```

**Before fix**: XSS payload stored/executed  
**After fix**: XSS payload sanitized or escaped

### Security Headers

```bash
curl -I http://localhost:3333/api/health
```

**Expected headers**:
```
Content-Security-Policy: ...
Permissions-Policy: camera=(), microphone=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

---

## Documentation Checklist

- [ ] Update API documentation with rate limiting info
- [ ] Document security incident response process
- [ ] Add security section to README
- [ ] Update onboarding docs for new developers
- [ ] Document security contact information

---

## Sign-off

| Task | Done | Date | Initials |
|------|------|------|----------|
| JWT Secret Rotation | | | |
| Rate Limiting | | | |
| XSS Prevention | | | |
| Error Handling | | | |
| Security Headers | | | |
| Documentation | | | |

**Security Team Review**:  
- [ ] All critical issues fixed
- [ ] All high-priority issues addressed
- [ ] Testing completed
- [ ] Documentation updated

**Deployment Approval**:  
- [ ] Security team sign-off
- [ ] Development lead approval
- [ ] QA team approval

---

## Rollback Plan

If any fix causes issues:

1. Revert to previous JWT secret
2. Disable rate limiting temporarily
3. Roll back security header changes
4. Restore previous error handler

---

## Contact

For questions during remediation:
- Security Team: security@fastwork.dev
- Development Lead: dev-lead@fastwork.dev

---

**Last Updated**: 2026-12-03  
**Next Review**: 2026-12-10
