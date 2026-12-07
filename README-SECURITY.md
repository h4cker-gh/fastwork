# Fastwork Security Testing Suite

This directory contains security assessment tools and documentation for the Fastwork application.

---

## Files

| File | Description |
|------|-------------|
| `SECURITY_ASSESSMENT.md` | Comprehensive security assessment report |
| `SECURITY_SUMMARY.md` | Executive summary for stakeholders |
| `SECURITY_REMEDIATION.md` | Step-by-step fix instructions |
| `security-testing.md` | Manual testing guide |
| `poc-jwt-forgery.js` | JWT token forgery PoC |
| `poc-rate-limiting.js` | Rate limiting bypass demonstration |
| `README-SECURITY.md` | This file |

---

## Quick Start

### 1. Review the Assessment

```bash
cat SECURITY_SUMMARY.md
```

### 2. Run the JWT Forgery PoC

```bash
node poc-jwt-forgery.js
```

This demonstrates the hardcoded JWT secret vulnerability.

### 3. Manual Testing Guide

```bash
cat security-testing.md
```

Follow the step-by-step instructions to reproduce each finding.

---

## Assessment Coverage

### Authentication & Authorization
- ✅ JWT implementation review
- ✅ Session cookie security
- ✅ Password hashing (Argon2id)

### Input Validation
- ✅ Zod schema review
- ✅ SQL injection testing (with sqlmap)
- ✅ XSS vulnerability scanning

### Access Controls
- ✅ IDOR testing
- ✅ Ownership verification
- ✅ Role-based access checks

### Error Handling
- ✅ Information disclosure review
- ✅ Stack trace exposure check
- ✅ Error response format

### API Security
- ✅ Rate limiting verification
- ✅ CORS configuration
- ✅ Security headers audit

---

## Tools Used

| Tool | Purpose | Status |
|------|---------|--------|
| `jose` | JWT token forging | ✅ PoC ready |
| `express-rate-limit` | Rate limiting | ✅ Fix provided |
| `sqlmap` | SQL injection testing | ✅ Tested |
| `curl` | API endpoint testing | ✅ All tests |
| `node` | PoC scripts | ✅ Running |

---

## Running the Tests

### Pre-requisites

```bash
# Start the Fastwork API server
cd apps/api
npm run dev
```

### Test 1: JWT Forgery

```bash
node poc-jwt-forgery.js
```

**Expected**: Tokens forged for any user ID

### Test 2: SQL Injection (Zod validation)

```bash
sqlmap -u "http://localhost:3333/api/projects" \
  --data "category=software" \
  --level 3
```

**Expected**: Zod prevents injection attacks

### Test 3: Rate Limiting

```bash
# Without rate limiting, all requests succeed
for i in {1..100}; do
  curl -s -X POST http://localhost:3333/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}'
done
```

**Expected**: All 100 requests processed (rate limiting needed)

### Test 4: XSS Prevention

```bash
# Test if user input is properly escaped
curl -X POST http://localhost:3333/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "xss@test.com",
    "password": "password",
    "passwordConfirmation": "password",
    "bio": "<script>alert(1)</script>"
  }'
```

**Expected**: Input sanitized or escaped

---

## Reporting Security Issues

### To the Development Team

1. **Critical Issues** (JWT secret, rate limiting)
   - Report immediately
   - Include reproduction steps
   - Provide fix recommendations

2. **High Priority Issues**
   - Address in next sprint
   - Include severity and impact

3. **Medium/Low Issues**
   - Schedule for future releases
   - Document for tracking

### Security Contact

For sensitive security issues, contact the security team directly.

---

## Compliance

### OWASP Top 10 Coverage

| Category | Status | Notes |
|----------|--------|-------|
| A01:2021 - Broken Access Control | ✅ Mostly fixed | Rate limiting needed |
| A02:2021 - Cryptographic Failures | ⚠️ Needs work | JWT secret issue |
| A03:2021 - Injection | ✅ Fixed | Zod prevents injection |
| A04:2021 - Insecure Design | ✅ Good | Proper patterns used |
| A05:2021 - Security Misconfiguration | ⚠️ Needs work | Rate limiting, headers |
| A06:2021 - Vulnerable Components | ✅ Good | Up-to-date dependencies |
| A07:2021 - Identification Failures | ⚠️ Needs work | Rate limiting needed |
| A08:2021 - Software & Data Integrity | ✅ Good | Proper validation |
| A09:2021 - Security Logging | ⚠️ Needs work | Enhanced logging needed |
| A10:2021 - SSRF | ✅ Not applicable | No external requests |

---

## Continuous Security

### Daily
- Monitor error logs for anomalies
- Check for unusual authentication patterns

### Weekly
- Review rate limit logs
- Audit user registration patterns
- Check for suspicious API usage

### Monthly
- Penetration testing
- Dependency vulnerability scan
- Security header audit

---

## Troubleshooting

### JWT Token Forgery Not Working?

1. Verify the API server is running
2. Check the JWT secret in `.env`
3. Ensure the `jose` library is installed

### Rate Limiting Not Working?

1. Install `express-rate-limit`
2. Verify middleware is applied
3. Check for conflicting middleware

### SQL Injection Test Not Working?

1. Verify Zod validation is active
2. Check error messages for validation
3. Review schema definitions

---

## Contributing

### Adding New Tests

1. Create a PoC script in `poc-*.js`
2. Document in `security-testing.md`
3. Update this README

### Adding New Scans

1. Create a scan script in `scan-*.js`
2. Document expected behavior
3. Add to CI/CD pipeline

---

## License

This security assessment is provided as-is for educational purposes.

---

## Acknowledgments

- Assessment performed by Red Team
- Tools: jose, express-rate-limit, sqlmap
- Testing methodology: OWASP Top 10 + custom checks

---

## Contact

For questions about this assessment:
- Security Team: security@fastwork.dev
- Developer: See MAINTAINERS.md
