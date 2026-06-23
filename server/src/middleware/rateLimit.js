import rateLimit from 'express-rate-limit';

const createLimiter = (windowMin, max, message) =>
  rateLimit({
    windowMs: windowMin * 60 * 1000,
    max,
    message: { success: false, message },
    standardHeaders: true,
    legacyHeaders: false,
  });

/** Applied globally to all routes */
export const globalLimiter = createLimiter(15, 300, 'Too many requests, please try again later.');

/** Strict limiter for auth endpoints (login, register, forgot-password) */
export const authLimiter = createLimiter(60, 10, 'Too many auth attempts, please try again in an hour.');

/** Listing creation limiter */
export const createListingLimiter = createLimiter(60, 20, 'Listing creation limit reached. Try again later.');
