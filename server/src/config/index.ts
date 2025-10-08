import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

// 1️⃣ Define the Zod schema for your env variables
const envSchema = z.object({
    PORT: z
        .string()
        .transform((val) => parseInt(val, 10))
        .refine((val) => !isNaN(val), { message: "PORT must be a number" }),
    MONGO_URI: z.string().min(1, "MONGO_URI is required"),
    CLIENT_URL: z.string().url("CLIENT_URL must be a valid URL"),
    JWT_ACCESS_SECRET: z.string().min(10, "JWT_SECRET must be at least 10 characters"),
    NODE_ENV: z.enum(["development", "production", "test"]),

    // Email-related vars
    SMTP_USER: z.string().min(1, "SMTP_USER is required"),
    SMTP_PASS: z.string().min(1, "SMTP_PASS is required"),
    SMTP_HOST: z.string().min(1, "SMTP_HOST is required"),
    SMTP_PORT: z
        .string()
        .transform((val) => parseInt(val, 10))
        .refine((val) => !isNaN(val), { message: "SMTP_PORT must be a number" }),
    // UPSTASH
    UPSTASH_REDIS_URL: z.string().min(1, "UPSTASH_REDIS_URL is required"),
});

// 2️⃣ Parse and validate process.env
const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
    console.error("❌ Invalid environment variables:", parsedEnv.error.format());
    throw new Error("Invalid environment variables. Check your .env file!");
}

// 3️⃣ Determine host based on NODE_ENV
const HOST =
    parsedEnv.data.NODE_ENV === "development"
        ? `http://localhost:${parsedEnv.data.PORT}`
        : parsedEnv.data.CLIENT_URL;

// 4️⃣ Export the validated config
const _config = {
    ENV: {
        PORT: parsedEnv.data.PORT,
        MONGO_URI: parsedEnv.data.MONGO_URI,
        CLIENT_URL: parsedEnv.data.CLIENT_URL,
        JWT_SECRET: parsedEnv.data.JWT_ACCESS_SECRET,
        NODE_ENV: parsedEnv.data.NODE_ENV,
        HOST,
        nodeEnv: parsedEnv.data.NODE_ENV,

        // Email env
        SMTP_USER: parsedEnv.data.SMTP_USER,
        SMTP_PASS: parsedEnv.data.SMTP_PASS,
        SMTP_HOST: parsedEnv.data.SMTP_HOST,
        SMTP_PORT: parsedEnv.data.SMTP_PORT,


        //UPSTASH
        UPSTASH_REDIS_URL: process.env.UPSTASH_REDIS_URL,

        //JWT
        REFRESH_TOKEN_EXPIRY: 7 * 24 * 60 * 60, // 7 days
        ACCESS_TOKEN_EXPIRY: 15 * 60, // 15 minutes

        //Queues
        // Names
        Queues: {
            QueuesNames: {
                emailQueue: "emailQueue",
                smsQueue: "smsQueue",
                reportQueue: "reportQueue",

            }
        },

        //Roles
        Roles: {
            USER: "user",
            ADMIN: "admin"
        }

    },
};

export default _config;
