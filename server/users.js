const users = {
  free_user: {
    tier: 'free',
    limit: 3,
    refillRate: 0.2, // 1 token every 5 seconds — slow enough to easily hit the limit
    requiresSubscription: false,
  },
  pro_user: {
    tier: 'pro',
    limit: 20,
    refillRate: 1, // 1 token per second
    requiresSubscription: true,
  },
};

module.exports = users;
