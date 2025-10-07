import rateLimit, { RateLimitRequestHandler } from "express-rate-limit";

interface RateLimiterOptions {
    windowMs?: number;           // Time window in ms
    max?: number;                // Max requests in window
    message?: string;            // Response message when limit exceeded
    keyGenerator?: (req: any) => string; // Optional custom key (IP, email, etc.)
}

export const createRateLimiter = ({
    windowMs = 15 * 60 * 1000, // default 15 minutes
    max = 100,                 // default 100 requests
    message = "Too many requests, try again later.",
    keyGenerator,
}: RateLimiterOptions): RateLimitRequestHandler => {
    return rateLimit({
        windowMs,
        max,
        message,
        keyGenerator,
        standardHeaders: true, // send rate limit info in headers
        legacyHeaders: false,  // disable X-RateLimit-* headers
    });
};
