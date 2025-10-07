// routes/authRoutes.ts

import { Router } from 'express';
import authController from '@/controllers/auth.controller';
import { protect } from '@/middleware/custom/user/protect';
import { validateRequest } from '@/middleware/custom/validateSchema';
import {
    registerSchema,
    otpSchema,
    personalInfoSchema,
    loginSchema,
    resendOtpSchema,
} from '@/validators/zod/auth';
import { createRateLimiter } from '@/utils/rateLimiter';

const router = Router();



const otpRateLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3,                    // max 5 OTP requests per email
    message: "Too many OTP requests. Try again in 1 hour.",
    keyGenerator: (req) => req.body.email, // per email
});

// 🔓 Public Routes

// @route   POST /register
// @desc    Register new user and send otp
router.post('/register', otpRateLimiter, validateRequest(registerSchema), authController.register);

// @route   POST /register/verify-otp
// @desc    Verify user OTP
router.post('/register/verify-otp', validateRequest(otpSchema), authController.verifyOtp);

// @route   POST /register/resend-otp
// @desc    Resend OTP
router.post('/register/resend-otp', otpRateLimiter, validateRequest(resendOtpSchema), authController.resendOtp);

// @route   POST /register/personal
// @desc    Complete personal info after OTP
router.post('/register/personal', validateRequest(personalInfoSchema), authController.personalInfo);

// @route   POST /login
// @desc    Login user and set tokens
router.post('/login', validateRequest(loginSchema), authController.login);


// @route   POST /refresh-token
// @desc    Refresh access token using refresh token
router.post('/refresh-token', authController.refreshToken);


// 🔐 Protected Routes
router.use(protect);

// @route   POST /logout
// @desc    Logout user and clear cookies
router.post('/logout', authController.logout);

// @route   GET /profile
// @desc    Get user profile
router.get('/profile', authController.getProfile);

export default router;
