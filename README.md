# API Monetization Workshop

A 1-hour workshop teaching API monetization and rate limiting with the Token Bucket algorithm, plus a working Stripe paywall.

## Stack
- Backend: Node.js + Express
- Frontend: Vanilla HTML/JS
- Payments: Stripe Payment Links
- No database (in-memory state)

## Setup

```bash
cd monetize-workshop
npm install
STRIPE_PAYMENT_LINK="https://buy.stripe.com/test_XXXX" npm start
```

Open http://localhost:3000

## Tiers

| Tier       | Burst | Refill          | Paywall |
|------------|-------|-----------------|---------|
| free_user  | 3     | 1 token / 5 s   | No      |
| pro_user   | 20    | 1 token / 1 s   | Yes     |

Pro requests return **402 Payment Required** until the user completes Stripe checkout.

## Stripe setup (test mode)

1. Create a free Stripe account at https://dashboard.stripe.com/register and stay in **Test mode**.
2. Create a Product + recurring Price (e.g. "Pro API — $10/mo").
3. Go to **Payment Links → New** and pick that price.
4. Under "After payment", choose **Don't show confirmation page → Redirect to your website** and set:
   ```
   http://localhost:3000/success?user={CHECKOUT_SESSION_CLIENT_REFERENCE_ID}
   ```
5. Save and copy the payment link URL (looks like `https://buy.stripe.com/test_XXXX`).
6. Export it before starting the server:
   ```bash
   export STRIPE_PAYMENT_LINK="https://buy.stripe.com/test_XXXX"
   npm start
   ```
7. To test: select **pro_user**, click Fetch → 402 → click **Upgrade to Pro** → pay with card `4242 4242 4242 4242` (any future date, any CVC) → you're redirected back and pro_user now works.

> ⚠️ The `/success` endpoint trusts a query param. That's fine for a workshop demo but **not** for production — in production, listen to the `checkout.session.completed` webhook instead. See [Stripe webhook docs](https://stripe.com/docs/webhooks).

## Workshop Flow

1. Explore tiers in [server/users.js](server/users.js).
2. Implement the Token Bucket algorithm in [server/rateLimiter.js](server/rateLimiter.js).
3. Spam the free tier → hit 429 → see upgrade CTA.
4. Try pro → hit 402 → complete Stripe checkout → pro unlocked.

## Branches
- `main`: starter code with a stubbed `allowRequest`.
- `solution`: completed Token Bucket using passive time-based refill.
