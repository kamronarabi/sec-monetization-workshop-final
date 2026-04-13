# API Monetization Workshop

A 1-hour workshop teaching API monetization and rate limiting with the Token Bucket algorithm.

## Stack
- Backend: Node.js + Express
- Frontend: Vanilla HTML/JS
- No database (in-memory state)

## Setup

```bash
cd monetize-workshop
npm install
npm start
```

Then open http://localhost:3000

## Workshop Flow

1. Explore the two tiers in [server/users.js](server/users.js):
   - `free_user`: limit 5, refillRate 1/s
   - `pro_user`: limit 100, refillRate 5/s
2. Implement the Token Bucket algorithm in [server/rateLimiter.js](server/rateLimiter.js).
3. Test from the UI:
   - Select `free_user`, spam "Fetch /api" — you'll see a 429 and the "Upgrade to Pro" button.
   - Switch to `pro_user` — plenty of headroom.

## Branches
- `main`: starter code with a stubbed `allowRequest`.
- `solution`: completed Token Bucket implementation using passive time-based refill.
