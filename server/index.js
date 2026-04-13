const express = require('express');
const path = require('path');
const users = require('./users');
const { allowRequest, getRemaining } = require('./rateLimiter');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, '..', 'client')));

app.use('/api', (req, res, next) => {
  const apiKey = req.header('x-api-key');
  const user = users[apiKey];

  if (!user) {
    return res.status(401).json({ error: 'Invalid or missing x-api-key header' });
  }

  const allowed = allowRequest(apiKey, apiKey);

  if (!allowed) {
    res.set('Retry-After', '1');
    return res.status(429).json({
      error: 'Rate limit exceeded',
      tier: user.tier,
      remaining: getRemaining(apiKey) ?? 0,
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
