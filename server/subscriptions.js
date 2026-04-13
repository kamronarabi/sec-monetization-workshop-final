// In-memory subscription store. Production: back with a DB + Stripe webhooks.
const subscribed = new Set();

function isSubscribed(userId) {
  return subscribed.has(userId);
}

function activate(userId) {
  subscribed.add(userId);
}

function deactivate(userId) {
  subscribed.delete(userId);
}

module.exports = { isSubscribed, activate, deactivate };
