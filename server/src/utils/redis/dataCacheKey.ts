import { redisClient } from "@/lib/redis";

export type CacheType = "all" | "symbol" | "latest" | "date" | "filter" | "dateRange";

export const CacheUtil = {
    key: (type: CacheType, identifier?: string | object) => {
        if (typeof identifier === "object") return `static:${type}:${JSON.stringify(identifier)}`;
        return identifier ? `static:${type}:${identifier}` : `static:${type}`;
    },

    set: async (type: CacheType, identifier: string | object, value: any, ttl = 300) => {
        const key = CacheUtil.key(type, identifier);
        await redisClient?.set(key, JSON.stringify(value), "EX", ttl);
    },

    get: async <T>(type: CacheType, identifier?: string | object): Promise<T | null> => {
        const key = CacheUtil.key(type, identifier);
        const cached = await redisClient?.get(key);
        return cached ? (JSON.parse(cached) as T) : null;
    },

    del: async (type: CacheType, identifier?: string | object) => {
        const key = CacheUtil.key(type, identifier);
        await redisClient?.del(key);
    },

    delPattern: async (pattern: string) => {
        const keys = await redisClient?.keys(pattern);
        if (keys?.length) await redisClient?.del(keys);
    },

    revalidateAfterBulkUpdate: async (date?: string, symbols?: string[]) => {
        await CacheUtil.del("all"); // clear all stocks cache
        await CacheUtil.delPattern(`static:latest:*`); // clear all latest caches
        if (date) {
            await CacheUtil.del("date", date); // clear date cache if provided
        }
        if (symbols?.length) {
            for (const symbol of symbols) {
                await CacheUtil.del("symbol", symbol.toUpperCase());
            }
        }
        await CacheUtil.delPattern(`static:filter:*`); // clear filtered caches
    },
};