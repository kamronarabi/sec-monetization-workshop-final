const users = require('./users');

// Per-user state: { tokens, lastRefill }
const buckets = {};

// TODO: Implement Token Bucket with passive (time-based) refill.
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
