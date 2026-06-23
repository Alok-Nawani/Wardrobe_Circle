/**
 * Wraps async route handlers to catch errors and forward to Express error handler.
 * Eliminates try/catch boilerplate in every controller.
 *
 * @param {Function} fn - async express handler (req, res, next) => Promise
 * @returns {Function}  - express middleware
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
