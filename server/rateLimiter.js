const users = require('./users');

const buckets = {};

/**
 * Token Bucket algorithm with passive (lazy) refill.
 *
 * Instead of using setInterval to add tokens, we compute how many tokens
 * should have accumulated since the last request based on elapsed time.
 * This is O(1) per request and scales to any number of users.
 */
function allowRequest(userId, tier) {
  const config = users[tier];
  if (!config) return false;

  const now = Date.now();

  if (!buckets[userId]) {
    buckets[userId] = { tokens: config.limit, lastRefill: now };
  }

  const bucket = buckets[userId];

  const elapsedSeconds = (now - bucket.lastRefill) / 1000;
  const refill = elapsedSeconds * config.refillRate;
  bucket.tokens = Math.min(config.limit, bucket.tokens + refill);
  bucket.lastRefill = now;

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
