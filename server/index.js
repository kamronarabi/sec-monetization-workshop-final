const express = require('express');
const path = require('path');
const users = require('./users');
const { allowRequest, getRemaining } = require('./rateLimiter');
const { isSubscribed, activate } = require('./subscriptions');

const app = express();
const PORT = 3000;

// Stripe Payment Link — set STRIPE_PAYMENT_LINK in your env.
// Create one at https://dashboard.stripe.com/test/payment-links and append
// ?client_reference_id=pro_user so we know who to upgrade on success.
const STRIPE_PAYMENT_LINK =
  process.env.STRIPE_PAYMENT_LINK ||
  'https://buy.stripe.com/test_PLACEHOLDER_REPLACE_ME';

app.use(express.static(path.join(__dirname, '..', 'client')));

// Expose the Stripe URL (and the success redirect target) to the frontend.
app.get('/config', (req, res) => {
  const successUrl = `${req.protocol}://${req.get('host')}/success?user={CHECKOUT_SESSION_CLIENT_REFERENCE_ID}`;
  res.json({ paymentLink: STRIPE_PAYMENT_LINK, successUrl });
});

// Stripe Payment Link success redirect.
// Configure the Payment Link's "After payment" URL to:
//   http://localhost:3000/success?user={CHECKOUT_SESSION_CLIENT_REFERENCE_ID}
// and set client_reference_id=pro_user when sending the user to Stripe.
// For production, replace this with a Stripe webhook listening to
// checkout.session.completed — query params are trivially spoofable.
app.get('/success', (req, res) => {
  const userId = req.query.user;
  if (userId && users[userId]) {
    activate(userId);
  }
  res.redirect('/?upgraded=1');
});

app.use('/api', (req, res, next) => {
  const apiKey = req.header('x-api-key');
  const user = users[apiKey];

  if (!user) {
    return res.status(401).json({ error: 'Invalid or missing x-api-key header' });
  }

  // Paywall: pro tier requires an active subscription.
  if (user.requiresSubscription && !isSubscribed(apiKey)) {
    return res.status(402).json({
      error: 'Payment required',
      tier: user.tier,
      upgradeUrl: STRIPE_PAYMENT_LINK,
    });
  }

  const allowed = allowRequest(apiKey, apiKey);

  if (!allowed) {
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
