// In-memory subscription store. In production, back this with a database
// and Stripe webhooks (checkout.session.completed, customer.subscription.deleted).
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
