# Fastwork Security Remediation Guide

This guide provides step-by-step instructions to fix the identified security vulnerabilities.

---

## 🚨 Critical: JWT Secret Rotation

### Step 1: Generate a New Secret

```bash
# Run this command to generate a cryptographically secure secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

This will output a 128-character hex string like:
```
<GENERATED_SECRET_EXAMPLE>
```

### Step 2: Update the Environment File

Edit `apps/api/.env`:
```env
# OLD (INSECURE):
# JWT_SECRET="<REDACTED_JWT_SECRET>"

# NEW (SECURE):
JWT_SECRET="<GENERATED_SECRET_EXAMPLE>"
```

### Step 3: Implement Session Versioning

Update `apps/api/src/lib/jwt.ts` to include session versioning:

```typescript
// Before:
export function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(new Date(Date.now() + SESSION_DURATION_MS))
    .sign(secretKey);
}

// After:
export function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sessionVersion: 1 }) // Add session version
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(new Date(Date.now() + SESSION_DURATION_MS))
    .sign(secretKey);
}
```

Update `verifySessionToken` to check the version:
```typescript
export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    
    // Check session version
    if (payload.sessionVersion !== 1) {
      return null; // Old session, invalidate
    }
    
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
```

### Step 4: Invalidate All Existing Sessions

Create a migration script `apps/api/migrations/invalidate-sessions.js`:

```javascript
const { prisma } = require('./src/db/prisma');

async function invalidateSessions() {
  console.log('Invalidating all sessions...');
  
  // Update all users to have an invalidated session
  // You can add a sessionVersion field to the User model
  await prisma.user.updateMany({
    data: { sessionVersion: { increment: 1 } }
  });
  
  console.log('All sessions invalidated!');
}

invalidateSessions().catch(console.error);
```

### Step 5: Deploy and Test

```bash
# Restart the API server
cd apps/api
npm run dev

# Test login flow
curl -X POST http://localhost:3333/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

---

## 🔴 High: Rate Limiting Implementation

### Install Rate Limiting Library

```bash
npm install express-rate-limit
```

### Create Rate Limiter Middleware

Create `apps/api/src/middleware/rate-limiter.ts`:

```typescript
import rateLimit from 'express-rate-limit';

// Login endpoint rate limiter
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 login requests per window
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many login attempts. Please try again in 15 minutes.'
    }
  },
  standardHeaders: true, // Return rate limit info in headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  keyGenerator: (req) => req.ip, // Use IP address
});

// Registration endpoint rate limiter
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 registration requests per window
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many registration attempts. Please try again in 1 hour.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
});

// Global rate limiter for all API endpoints
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per window
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please try again in 15 minutes.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
});
```

### Apply Rate Limiters to Routes

Update `apps/api/src/app.ts`:

```typescript
import { loginLimiter, registerLimiter, globalLimiter } from './middleware/rate-limiter';

// Apply global rate limiter
app.use(globalLimiter);

// Apply specific rate limiters to auth routes
app.post('/api/auth/login', loginLimiter, authController.login);
app.post('/api/auth/register', registerLimiter, authController.register);
```

### Progressive Delay Implementation

Create `apps/api/src/middleware/progressive-delay.ts`:

```typescript
import type { RequestHandler } from 'express';
import { prisma } from '../db/prisma';

const failedAttempts = new Map<string, number>();

export const progressiveDelay: RequestHandler = async (request, response, next) => {
  const ip = request.ip;
  const attempts = failedAttempts.get(ip) || 0;
  
  if (attempts > 0) {
    // Add delay based on number of failed attempts
    const delay = Math.min(1000 * Math.pow(2, attempts), 30000); // Max 30 seconds
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  
  // Store failed attempts
  if (!response.statusCode || response.statusCode >= 400) {
    failedAttempts.set(ip, attempts + 1);
  } else {
    failedAttempts.delete(ip);
  }
  
  next();
};
```

---

## 🟠 High: Error Handling Sanitization

### Update Error Handler

Edit `apps/api/src/middleware/error-handler.ts`:

```typescript
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/errors";
import { env } from "../config/env";

// Sanitize error object
function sanitizeError(error: Error): Partial<Error> {
  const safeError: Partial<Error> = {
    name: error.name,
    message: error.message,
  };
  
  // Remove stack trace in production
  if (env.NODE_ENV !== 'production') {
    safeError.stack = error.stack;
  }
  
  return safeError;
}

type ErrorResponse = {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string[] | undefined>;
  };
};

function getBodyParserType(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("type" in error)) {
    return undefined;
  }

  const type = (error as { type?: unknown }).type;

  return typeof type === "string" ? type : undefined;
}

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof SyntaxError && "status" in error && error.status === 400) {
    response.status(400).json({
      error: { code: "INVALID_JSON", message: "O corpo da requisição não é um JSON válido." },
    });
    return;
  }

  if (error instanceof ZodError) {
    const body: ErrorResponse = {
      error: {
        code: "VALIDATION_ERROR",
        message: "Revise os campos informados.",
        fields: error.flatten().fieldErrors,
      },
    };

    response.status(400).json(body);
    return;
  }

  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: { code: error.code, message: error.message },
    });
    return;
  }

  const bodyParserType = getBodyParserType(error);

  if (bodyParserType === "entity.too.large") {
    response.status(413).json({
      error: { code: "IMAGE_TOO_LARGE", message: "A imagem deve ter no máximo 2 MB." },
    });
    return;
  }

  if (bodyParserType === "encoding.unsupported" || bodyParserType === "charset.unsupported") {
    response.status(415).json({
      error: {
        code: "UNSUPPORTED_MEDIA_TYPE",
        message: "Envie uma imagem PNG, JPEG ou WebP.",
      },
    });
    return;
  }

  // Sanitize error before logging
  const safeError = sanitizeError(error);
  
  // Log error with sanitized details
  console.error("Internal error:", {
    name: safeError.name,
    message: safeError.message,
    timestamp: new Date().toISOString(),
  });
  
  // Return generic error message in production
  const errorMessage = env.NODE_ENV === 'production' 
    ? "Erro interno do servidor." 
    : error instanceof Error ? error.message : "Erro interno do servidor.";

  response.status(500).json({
    error: { code: "INTERNAL_ERROR", message: errorMessage },
  });
};
```

---

## 🟡 Medium: Content Security Policy

### Update CSP in app.ts

```typescript
import helmet from 'helmet';

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"], // Required for some frameworks
        imgSrc: ["'self'", "data:", "https:"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
        connectSrc: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        manifestSrc: ["'self'"],
        workerSrc: ["'none'"],
      },
    },
    permissionsPolicy: {
      directives: {
        camera: ["'none'"],
        microphone: ["'none'"],
        geolocation: ["'none'"],
        fullscreen: ["'self'"],
        payment: ["'none'"],
        usb: ["'none'"],
        magnetometer: ["'none'"],
        gyroscope: ["'none'"],
        accelerometer: [""'none'"],
      },
    },
    crossOriginOpenerPolicy: {
      policy: "same-origin",
    },
    crossOriginEmbedderPolicy: {
      policy: "require-corp",
    },
  })
);
```

---

## Testing the Remediations

### Test JWT Secret Rotation

```bash
# Test with old secret (should fail)
node poc-jwt-forgery.js  # Will show "forged" token but it won't work with new secret

# Test with new secret
curl -X POST http://localhost:3333/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Test Rate Limiting

```bash
# Test login rate limiting
for i in {1..15}; do
  curl -s -X POST http://localhost:3333/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}' \
    -H "X-Test-IP: rate-test-$i"
  echo ""
done
```

Expected output: After ~10 attempts, you should get a 429 response.

### Test CSP Headers

```bash
curl -I http://localhost:3333/api/health
```

Expected headers:
```
Content-Security-Policy: default-src 'self'; script-src 'self'; ...
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

---

## Monitoring and Alerts

### Add Rate Limit Violation Logging

```typescript
// In rate-limiter.ts
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'logs/rate-limit.log' }),
  ],
});

// In rate limiter options
customHandler: (req, res, next) => {
  logger.info({
    ip: req.ip,
    url: req.url,
    action: 'rate_limited',
    timestamp: new Date().toISOString(),
  });
  res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many requests.' } });
},
```

### Security Dashboard

Consider adding a security monitoring dashboard that tracks:
- Failed login attempts
- Rate limit violations
- Token generation patterns
- Error frequency by type

---

## Summary

| Remediation | File | Time Estimate |
|-------------|------|---------------|
| JWT Secret Rotation | `apps/api/.env`, `apps/api/src/lib/jwt.ts` | 30 minutes |
| Rate Limiting | `apps/api/src/middleware/rate-limiter.ts`, `apps/api/src/app.ts` | 1 hour |
| Error Handling | `apps/api/src/middleware/error-handler.ts` | 30 minutes |
| CSP Headers | `apps/api/src/app.ts` | 15 minutes |
| Input Validation | `apps/api/src/lib/sanitization.ts` | 1 hour |

**Total Estimated Time**: 4 hours
