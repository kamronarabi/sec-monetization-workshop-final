const users = require('./users');

// Per-user state: { tokens, lastRefill }
const buckets = {};

// Token Bucket with passive (time-based) refill — O(1) per request, no timers.
function allowRequest(userId, tier) {
  const config = users[tier];
  if (!config) return false;

  const now = Date.now();

  // New user: start with a full bucket.
  if (!buckets[userId]) {
    buckets[userId] = { tokens: config.limit, lastRefill: now };
  }
  const bucket = buckets[userId];

  // Refill based on elapsed time since the last request, capped at limit.
  const elapsedSeconds = (now - bucket.lastRefill) / 1000;
  bucket.tokens = Math.min(config.limit, bucket.tokens + elapsedSeconds * config.refillRate);
  bucket.lastRefill = now;

  // Consume one token if available.
  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    return true;
  }
  return false;
}

function getRemaining(userId) {
  return buckets[userId] ? Math.floor(buckets[userId].tokens) : null;
}

function resetBucket(userId) {
  delete buckets[userId];
}

module.exports = { allowRequest, getRemaining, resetBucket };
