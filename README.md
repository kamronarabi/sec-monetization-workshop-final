# API Monetization Workshop

A 1-hour workshop: rate-limit a free API tier with the Token Bucket algorithm, then paywall a pro tier with Stripe.

**Stack:** Node + Express · Vanilla HTML/JS · Stripe Payment Links · no database

---

## Workshop Steps

### 1. Run the starter

```bash
npm install
npm start        # http://localhost:3000
```

Open the UI, pick `free_user`, click **Fetch /api**. It 429s immediately — because the rate limiter is a stub that always denies.

### 2. Implement the Token Bucket (free-tier rate limiting)

Open [server/rateLimiter.js](server/rateLimiter.js) and implement `allowRequest(userId, tier)`. Follow the TODO comment:
- Per-user bucket with capacity `limit`, refilled at `refillRate` tokens/sec.
- Refill passively using elapsed time (no `setInterval`).
- Return `true` when a token is available (and decrement), `false` otherwise.

Test: spam **Fetch /api** as `free_user`. First 3 succeed, then 429. Wait 5 s, 1 more succeeds.

### 3. Verify the pro paywall

Select `pro_user` and click Fetch. You should get **402 Payment Required** and an **Upgrade to Pro** button. The paywall is already wired in [server/index.js](server/index.js) — read it to see how it works.

### 4. Set up Stripe (test mode)

1. Sign up at https://dashboard.stripe.com/register and stay in **Test mode**.
2. **Products → Add product** → create one with a recurring price (e.g. "Pro API – $10/mo").
3. **Payment Links → New** → pick the price.
4. Under **After payment**, choose *Redirect to your website* and paste **literally**:
   ```
   http://localhost:3000/success?user={CHECKOUT_SESSION_CLIENT_REFERENCE_ID}
   ```
   Stripe substitutes the template variable at redirect time.
   > If Stripe rejects `http://localhost` URLs, run `ngrok http 3000` and use the HTTPS tunnel URL instead.
5. Copy the payment link (`https://buy.stripe.com/test_XXXX`).

### 5. Wire the link into the app

```bash
export STRIPE_PAYMENT_LINK="https://buy.stripe.com/test_XXXX"
npm start
```

### 6. Test the full upgrade flow

1. Select `pro_user` → Fetch → 402 → click **Upgrade to Pro**.
2. Pay with test card `4242 4242 4242 4242` (any future expiry, any CVC).
3. Stripe redirects back to `/success` → flag flips → you land on `/?upgraded=1`.
4. Click Fetch — pro now works with a 500-token bucket.

### 7. (Stretch) Harden for production

- Replace `/success` with a **Stripe webhook** listening for `checkout.session.completed`. Query params are spoofable.
- Persist subscriptions to a real database.
- Listen for `customer.subscription.deleted` to downgrade users.

---

## Branches
- `main` — starter with stubbed `allowRequest`.
- `solution` — completed Token Bucket using passive time-based refill.
