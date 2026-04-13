const users = {
  free_user: {
    tier: 'free',
    limit: 3,
    refillRate: 0.2, // 1 token every 5 seconds — slow enough to easily hit the limit
    requiresSubscription: false,
  },
  pro_user: {
    tier: 'pro',
    limit: 500,
    refillRate: 50, // feels effectively unlimited for demo purposes
    requiresSubscription: true,
  },
};

module.exports = users;
