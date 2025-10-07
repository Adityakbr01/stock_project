// middleware/custom/user/protect.ts

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "@/utils/ApiError";
import _config from "@/config";

// Extend the Request type to include `user`
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        role: string;
    };
}

// Middleware to protect routes (hybrid: cookie + header)
import { redisClient } from "@/lib/redis";

export const protect = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
) => {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
    } else if (req.cookies?.accessToken) {
        token = req.cookies.accessToken;
    }

    if (!token) throw new ApiError(401, "Unauthorized. No token provided.");

    try {
        const decoded = jwt.verify(token, _config.ENV.JWT_SECRET) as {
            id: string;
            role: string;
        };

        if (!decoded) throw new ApiError(401, "Invalid token")
        if (!redisClient) throw new ApiError(500, "Redis client not initialized")


        // Check Redis for current valid access token
        const storedAccessToken = await redisClient.get(`accessToken:${decoded.id}`);

        if (!storedAccessToken || storedAccessToken !== token) {
            throw new ApiError(401, "Access token invalid or logged out");
        }

        req.user = decoded;
        next();
    } catch (err) {
        throw new ApiError(401, "Invalid or expired token");
    }
};

