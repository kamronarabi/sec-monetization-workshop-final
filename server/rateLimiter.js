const users = require('./users');

// Per-user state: { tokens, lastRefill }
const buckets = {};

// Token Bucket with passive (time-based) refill — O(1) per request, no timers.
function allowRequest(userId, tier) {
  const config = users[tier];                  // look up this tier's capacity + refill rate
  if (!config) return false;                   // unknown tier → deny

  const now = Date.now();                      // timestamp in ms, used for refill math

  if (!buckets[userId]) {                      // first time we've seen this user?
    buckets[userId] = { tokens: config.limit, lastRefill: now }; // start full
  }
  const bucket = buckets[userId];              // grab their bucket state

  const elapsedSeconds = (now - bucket.lastRefill) / 1000;       // time since last check
  bucket.tokens = Math.min(config.limit, bucket.tokens + elapsedSeconds * config.refillRate); // add refill, cap at capacity
  bucket.lastRefill = now;                     // mark this moment as the new "last refill"

  if (bucket.tokens >= 1) {                    // enough for one request?
    bucket.tokens -= 1;                        // spend a token
    return true;                               // allow it
  }
  return false;                                // bucket empty → 429
}

function getRemaining(userId) {
  return buckets[userId] ? Math.floor(buckets[userId].tokens) : null;
}

function resetBucket(userId) {
  delete buckets[userId];
}

module.exports = { allowRequest, getRemaining, resetBucket };
