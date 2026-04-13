// Tier config: bucket capacity, refill rate (tokens/sec), and paywall flag.
const users = {
  free_user: {
    tier: 'free',
    limit: 3,
    refillRate: 0.2,
    requiresSubscription: false,
  },
  pro_user: {
    tier: 'pro',
    limit: 500,
    refillRate: 1,
    requiresSubscription: true,
  },
};

module.exports = users;
