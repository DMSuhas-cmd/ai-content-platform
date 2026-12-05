/**
 * Credit / Usage Limit Middleware
 * For the college project edition, all users enjoy unlimited AI generations.
 */
const checkCredits = async (req, res, next) => {
  // Unlimited access for college project demonstration
  next();
};

module.exports = {
  checkCredits,
};
