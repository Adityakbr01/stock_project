import _config from "@/config";
import { redisClient } from "@/lib/redis";
import { Subscription } from "@/models/Payments/Subscription.model";
import User from "@/models/Users/user.model";
import { enqueueEmail } from "@/services/email.service";
import { ApiError } from "@/utils/ApiError";
import { getRegisterOtp, storeRegisterOtp } from "@/utils/otp/otp";
import { deleteRefreshToken } from "@/utils/redis/tokens";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { generateOtp } from "./otpService";

const authService = {
    register: async (email: string, password: string) => {
        const existingUser = await User.findOne({ email });
        // Case: existing user
        if (existingUser) {
            if (!existingUser.isVerified) {
                const otp = generateOtp();
                const otpHash = await bcrypt.hash(otp, 10);

                existingUser.otp = otpHash;
                existingUser.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
                await existingUser.save();

                await storeRegisterOtp(email, otpHash);
                await enqueueEmail(email, "Verify your email", `Your OTP is: ${otp}`);
                // Friendly message for unverified user
                throw new ApiError(409, "Account not verified. OTP resent to your email.");
            }

            // Verified user
            throw new ApiError(400, "User already exists and is verified. Please login.");
        }


        // Case: new user
        const otp = generateOtp();
        const otpHash = await bcrypt.hash(otp, 10);

        await User.create({
            username: email,
            email,
            password,
            isVerified: false,
            otp: otpHash,
            createdAt: new Date(),
            isBanned: false,
            role: "user",
            enrolledCourses: [],
            otpExpiry: new Date(Date.now() + 5 * 60 * 1000),
            phone: "",
            bio: "",
            socialLinks: {
                github: "",
                linkedin: "",
                twitter: "",
            },
        });

        await storeRegisterOtp(email, otpHash);
        await enqueueEmail(email, "Verify your email", `Your OTP is: ${otp}`);

        return { message: "Registration successful. Please verify your email." };
    },
    verifyOtp: async (email: string, otp: string) => {
        const user = await User.findOne({ email });
        if (!user) throw new ApiError(404, "User not found");

        if (user.isVerified) {
            return { message: "Email already verified" };
        }

        const storedOtpHash = await getRegisterOtp(email);
        if (!storedOtpHash) throw new ApiError(400, "OTP expired or invalid");

        const isValid = await bcrypt.compare(otp, storedOtpHash);
        if (!isValid) throw new ApiError(400, "Invalid OTP");

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiry = undefined;
        user.isEmailVerified = true;
        await user.save();

        return { message: "Email verified successfully" };
    },
    resendOtp: async (email: string) => {
        const user = await User.findOne({ email });
        if (!user) throw new ApiError(404, "User not found");

        if (user.isVerified) {
            return { message: "Email is already verified" };
        }

        const otp = generateOtp();
        const otpHash = await bcrypt.hash(otp, 10);

        user.otp = otpHash;
        user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
        await user.save();

        await storeRegisterOtp(email, otpHash);
        await enqueueEmail(email, "Resend OTP", `Your new OTP is: ${otp}`);
        // await sendEmail(email, "Resend OTP", `Your new OTP is: ${otp}`);

        return { message: "OTP resent successfully. Please check your email." };
    },
    updatePersonalInfo: async (email: string, name: string, phone: string) => {
        const user = await User.findOne({ email });
        if (!user) {
            throw new ApiError(404, "User not found");
        }

        // Check if username is taken by another user
        const usernameTaken = await User.findOne({ username: name, _id: { $ne: user._id } });
        if (usernameTaken) {
            throw new ApiError(400, "Username already taken");
        }

        // Check if phone is taken by another user (if you're saving phone on user)
        const phoneTaken = await User.findOne({ phone, _id: { $ne: user._id } });
        if (phoneTaken) {
            throw new ApiError(400, "Phone number already in use");
        }

        name = name.trim();
        phone = phone.trim();

        // Update fields
        user.username = name;
        user.phone = phone;

        await user.save();

        return {
            message: "Personal info updated successfully",
            user: {
                email: user.email,
                name: user.username,
                phone: user.phone,
            },
        };
    },
    login: async (email: string, password: string) => {
        const user = await User.findOne({ email }).select("+password");
        if (!user) throw new ApiError(404, "User not found");

        const isPasswordValid = await bcrypt.compare(password, user.password!);
        if (!isPasswordValid) throw new ApiError(401, "Invalid credentials");
        if (!user.isVerified) throw new ApiError(403, "Email not verified");

        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        if (!redisClient) {
            throw new ApiError(500, "Redis client not initialized");
        }

        // ✅ Store both tokens in Redis (single-device control)
        await redisClient.set(`accessToken:${user.id}`, accessToken, "EX", _config.ENV.ACCESS_TOKEN_EXPIRY); // 15min
        await redisClient.set(`refreshToken:${user.id}`, refreshToken, "EX", _config.ENV.REFRESH_TOKEN_EXPIRY); // 7 days

        user.lastLogin = new Date();
        await user.save();

        return {
            message: "Login successful",
            accessToken,
            refreshToken,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                name: user.username,
            },
        };
    },
    logout: async (userId: string) => {
        const user = await User.findById(userId);
        if (!user) throw new ApiError(404, "User not found");
        await deleteRefreshToken(userId);
        user.refreshToken = undefined;
        await user.save();
        return { message: "Logged out successfully" };
    },
    refreshAccessToken: async (refreshToken: string) => {
        if (!refreshToken) throw new ApiError(401, "Refresh token missing");

        let payload: any;
        try {
            payload = jwt.verify(refreshToken, _config.ENV.JWT_SECRET as string);
        } catch {
            throw new ApiError(401, "Invalid or expired refresh token");
        }

        const userId = payload.id;

        if (!redisClient) {
            throw new ApiError(500, "Redis client not initialized");
        }

        // ✅ 1. Check stored refresh token in Redis
        const storedRefreshToken = await redisClient.get(`refreshToken:${userId}`);
        if (!storedRefreshToken || storedRefreshToken !== refreshToken) {
            throw new ApiError(401, "Refresh token not recognized or user logged out");
        }

        // ✅ 2. Verify that user still exists
        const user = await User.findById(userId);
        if (!user) throw new ApiError(404, "User not found");

        // ✅ 3. Rotate tokens
        const newAccessToken = user.generateAccessToken();
        const newRefreshToken = user.generateRefreshToken();

        // ✅ 4. Store both new tokens in Redis (invalidate old ones)
        await redisClient.set(`accessToken:${userId}`, newAccessToken, "EX", _config.ENV.ACCESS_TOKEN_EXPIRY);
        await redisClient.set(`refreshToken:${userId}`, newRefreshToken, "EX", _config.ENV.REFRESH_TOKEN_EXPIRY);

        // ✅ 5. Return new tokens
        return {
            message: "Token refreshed successfully",
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        };
    },
    getProfile: async (userId: string) => {
        const user = await User.findById(userId).select("-password -otp -otpExpiry -refreshToken");
        if (!user) throw new ApiError(404, "User not found");

        // Fetch current active subscription
        const currentSubscription = await Subscription.findOne({
            user: userId,
            endDate: { $gte: new Date() }, // still active
        })
            .sort({ endDate: -1 })
            .populate("plan");

        return {
            message: "Profile fetched successfully",
            user,
            currentSubscription,
        };
    },
};

export default authService;
