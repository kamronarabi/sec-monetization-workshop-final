const users = require('./users');

// Per-user state: { tokens, lastRefill }
const buckets = {};

// TODO: Implement Token Bucket with passive (time-based) refill.
// Steps:
//   1. Look up tier config in users[tier]; return false if unknown.
//   2. If no bucket for userId, create one full (tokens = limit, lastRefill = now).
//   3. Compute elapsed seconds since lastRefill and add elapsed * refillRate tokens (cap at limit).
//   4. Update lastRefill = now.
//   5. If tokens >= 1, decrement and return true; else return false.
function allowRequest(userId, tier) {
  return false;
}

function getRemaining(userId) {
  return buckets[userId] ? Math.floor(buckets[userId].tokens) : null;
}

function resetBucket(userId) {
  delete buckets[userId];
}

module.exports = { allowRequest, getRemaining, resetBucket };
