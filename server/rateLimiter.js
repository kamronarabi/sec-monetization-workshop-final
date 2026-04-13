const users = require('./users');

// In-memory store for each user's token bucket state.
// Shape: { [userId]: { tokens: number, lastRefill: number } }
const buckets = {};

/**
 * TODO (Workshop Exercise): Implement the Token Bucket algorithm.
 *
 * The Token Bucket algorithm works like this:
 *   1. Each user has a "bucket" with a maximum capacity (users[tier].limit).
 *   2. Tokens refill passively over time at users[tier].refillRate tokens/sec.
 *      (We do NOT use setInterval — we calculate elapsed time on each request.)
 *   3. Every request consumes 1 token.
 *   4. If the bucket has >= 1 token, allow the request and decrement.
 *   5. If the bucket is empty, reject the request (return false).
 *
 * Steps to implement:
 *   - Look up the tier config from `users[tier]`.
 *   - If no bucket exists for userId, initialize one (full bucket, lastRefill = now).
 *   - Calculate elapsed seconds since lastRefill.
 *   - Add (elapsed * refillRate) tokens, capped at `limit`.
 *   - Update lastRefill = now.
 *   - If tokens >= 1, decrement and return true.
 *   - Otherwise, return false.
 */
function allowRequest(userId, tier) {
  // TODO: implement Token Bucket here
  return false;
}

function getRemaining(userId) {
  return buckets[userId] ? Math.floor(buckets[userId].tokens) : null;
}

function resetBucket(userId) {
  delete buckets[userId];
}

module.exports = { allowRequest, getRemaining, resetBucket };
