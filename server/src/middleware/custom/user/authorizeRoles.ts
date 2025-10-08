import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./protect";
import { ApiError } from "@/utils/ApiError";

export const authorizeRoles = (...roles: string[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            throw new ApiError(403, "Access denied. Insufficient permissions.");
        }
        next();
    };
};
