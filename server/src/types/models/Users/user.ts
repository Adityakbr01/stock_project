import mongoose, { Document, Types } from "mongoose";

export interface IEnrolledCourse {
  courseId: mongoose.Types.ObjectId;
  enrolledAt: Date;
}

export interface ISocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
}

export type UserRole = "admin" | "user";
export type UserProvider = "Google" | "Local" | "Github" | "Facebook";

export interface IUser extends Document {
  username?: string;
  email: string;
  providers: UserProvider[];
  password?: string; // optional for non-local providers
  role: UserRole;
  city?: string;
  profilePicture?: string;
  isEmailVerified: boolean;
  otp?: string;
  otpExpiry?: Date;
  refreshToken?: string;
  isBanned: boolean;
  isVerified: boolean;
  phone?: string;
  lastLogin?: Date;
  bio?: string;
  socialLinks: ISocialLinks;

  // instance methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  generateAccessToken(): string;
  generateRefreshToken(): string;

  //plan and subscriptions
  currentPlan?: Types.ObjectId;  // reference to Plan
  subscriptions: Types.ObjectId[]; // array of Subscription IDs
}

// If you want to add static methods:
export interface IUserModel extends mongoose.Model<IUser> {
  verifyAccessToken(token: string): any;
  verifyRefreshToken(token: string): any;
}
