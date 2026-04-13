const express = require('express');
const path = require('path');
const users = require('./users');
const { allowRequest, getRemaining, resetBucket } = require('./rateLimiter');
const { isSubscribed, activate } = require('./subscriptions');

const app = express();
const PORT = 3000;

// TODO: Create a Stripe Payment Link and export STRIPE_PAYMENT_LINK. See README.
const STRIPE_PAYMENT_LINK =
  process.env.STRIPE_PAYMENT_LINK ||
  'https://buy.stripe.com/test_PLACEHOLDER_REPLACE_ME';

app.use(express.static(path.join(__dirname, '..', 'client')));

// Expose the Stripe link to the frontend so the Upgrade button knows where to go.
app.get('/config', (req, res) => {
  res.json({ paymentLink: STRIPE_PAYMENT_LINK });
});

// Stripe Payment Link redirects here after payment. Production: use a webhook instead.
app.get('/success', (req, res) => {
  const userId = req.query.user && users[req.query.user] ? req.query.user : 'pro_user';
  activate(userId);
  resetBucket(userId);
  console.log(`[stripe] activated ${userId}`);
  res.redirect('/?upgraded=1');
});

// Auth + paywall + rate-limit pipeline for every /api request.
app.use('/api', (req, res, next) => {
  const apiKey = req.header('x-api-key');
  const user = users[apiKey];

  if (!user) {
    return res.status(401).json({ error: 'Invalid or missing x-api-key header' });
  }

  // Paywall: 402 when a paid tier is used without an active subscription.
  if (user.requiresSubscription && !isSubscribed(apiKey)) {
    return res.status(402).json({
      error: 'Payment required',
      tier: user.tier,
      upgradeUrl: STRIPE_PAYMENT_LINK,
    });
  }

  // Rate limit: 429 when the bucket is empty.
  if (!allowRequest(apiKey, apiKey)) {
    res.set('Retry-After', '1');
    return res.status(429).json({
      error: 'Rate limit exceeded',
      tier: user.tier,
      remaining: getRemaining(apiKey) ?? 0,
      upgradeUrl: user.tier === 'free' ? STRIPE_PAYMENT_LINK : undefined,
    });
  }

  req.user = user;
  req.userId = apiKey;
  next();
});

app.get('/api', (req, res) => {
  res.json({
    message: `Success! Hello, ${req.userId}.`,
    tier: req.user.tier,
    remaining: getRemaining(req.userId),
  });
});

app.listen(PORT, () => {
  console.log(`Workshop server running at http://localhost:${PORT}`);
});
