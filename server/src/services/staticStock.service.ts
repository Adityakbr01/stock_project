
import { redisClient } from "@/lib/redis";
import { IStaticStock, StaticStock } from "@/models/Companay/static.mode";
import logger from "@/utils/logger";

const CACHE_TTL = 60 * 5; // 5 minutes

export interface FilterOptions {
    from?: string;
    to?: string;
    symbols?: string[];
    sector?: string;
    industry?: string;
    index?: string;
    segment?: string;
    page?: number;
    limit?: number;
    sortBy?: "symbol" | "latestScore";
    sortOrder?: "asc" | "desc";
}
export type IStaticStockLean = Omit<IStaticStock, "save" | "_id" | "isNew" | "validate">;


export const staticStockService = {
    async getAll(): Promise<IStaticStock[]> {
        const cacheKey = "static:all";
        const cached = await redisClient?.get(cacheKey);
        if (cached) {
            logger.info("Cache hit for static:all")
            JSON.parse(cached);
        }
        const data = await StaticStock.find().lean() as unknown as IStaticStock[];
        await redisClient?.set(cacheKey, JSON.stringify(data), "EX", CACHE_TTL);
        return data;
    },
    async getBySymbol(symbol: string): Promise<IStaticStock | null> {
        const cacheKey = `static:${symbol}`;
        const cached = await redisClient?.get(cacheKey);
        if (cached) return JSON.parse(cached);

        const data = await StaticStock.findOne({ symbol: symbol.toUpperCase() }).lean() as unknown as IStaticStock | null;
        if (data)
            await redisClient?.set(cacheKey, JSON.stringify(data), "EX", CACHE_TTL);
        return data;
    },
    async create(payload: Partial<IStaticStock>): Promise<IStaticStock> {
        const stock = await StaticStock.create(payload);
        await redisClient?.del("static:all");
        return stock;
    },
    async update(symbol: string, updates: Partial<IStaticStock>): Promise<IStaticStock | null> {
        const stock = await StaticStock.findOneAndUpdate(
            { symbol: symbol.toUpperCase() },
            updates,
            { new: true }
        );
        if (stock) {
            await redisClient?.del(`static:${symbol}`);
            await redisClient?.del("static:all");
        }
        return stock;
    },
    async delete(symbol: string): Promise<boolean> {
        const result = await StaticStock.deleteOne({ symbol: symbol.toUpperCase() });
        if (result.deletedCount > 0) {
            await redisClient?.del(`static:${symbol}`);
            await redisClient?.del("static:all");
            return true;
        }
        return false;
    },
    async addOrUpdateScore(symbol: string, date: string, score: number) {
        const stock = await StaticStock.findOne({ symbol: symbol.toUpperCase() });
        if (!stock) throw new Error("Stock not found");

        const existing = stock.finalScores.find((fs) => fs.date === date);
        if (existing) {
            existing.score = score;
        } else {
            stock.finalScores.push({ date, score });
        }

        stock.lastUpdated = new Date();
        await stock.save();

        await redisClient?.del(`static:${symbol}`);
        await redisClient?.del("static:all");
        return stock;
    },
    //filtering
    async getByDate(date: string): Promise<any[]> {
        if (!date) throw new Error("Date is required");

        const cacheKey = `static:date:${date}`;
        const cached = await redisClient?.get(cacheKey);
        if (cached) return JSON.parse(cached);

        // Only return desired fields + finalScores filtered by date
        const data = await StaticStock.find(
            { finalScores: { $elemMatch: { date } } },
            {
                _id: 0, // remove _id
                symbol: 1,
                sector: 1,
                industry: 1,
                segment: 1,
                finalScores: { $elemMatch: { date } },
            }
        ).lean();

        await redisClient?.set(cacheKey, JSON.stringify(data), "EX", CACHE_TTL);
        return data;
    },
    async getFiltered(filters: FilterOptions): Promise<Partial<IStaticStock>[]> {
        const {
            from,
            to,
            symbols,
            sector,
            industry,
            index,
            segment,
            page = 1,
            limit = 20,
            sortBy = "symbol",
            sortOrder = "asc",
        } = filters;

        console.log("filters", filters)

        const cacheKey = `static:filter:${JSON.stringify(filters)}`;
        const cached = await redisClient?.get(cacheKey);
        if (cached) return JSON.parse(cached);

        // Build Mongo query
        const query: any = {};

        if (symbols) query.symbol = { $in: symbols.map((s) => s.toUpperCase()) };
        if (sector) query.sector = sector;
        if (industry) query.industry = industry;
        if (index) query.index = index;
        if (segment) query.segment = segment;

        if (from || to) {
            query.finalScores = { $elemMatch: {} };
            if (from) query.finalScores.$elemMatch.date = { $gte: from };
            if (to)
                query.finalScores.$elemMatch.date = {
                    ...query.finalScores.$elemMatch.date,
                    $lte: to,
                };
        }

        // Build sort
        let sort: any = {};
        if (sortBy === "symbol") sort.symbol = sortOrder === "asc" ? 1 : -1;
        if (sortBy === "latestScore") {
            // Sort by last finalScore in array
            sort["finalScores.date"] = sortOrder === "asc" ? 1 : -1;
        }

        const skip = (page - 1) * limit;

        const data = await StaticStock.find(query)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean<Partial<IStaticStock>[]>();

        await redisClient?.set(cacheKey, JSON.stringify(data), "EX", CACHE_TTL);

        return data;
    },
    async getLatest(filters: Partial<FilterOptions>): Promise<any[]> {
        const { symbols, sector, industry, index, segment } = filters;

        const cacheKey = `static:latest:${JSON.stringify(filters)}`;
        const cached = await redisClient?.get(cacheKey);
        if (cached) return JSON.parse(cached);

        const query: any = {};
        if (symbols) query.symbol = { $in: symbols.map((s) => s.toUpperCase()) };
        if (sector) query.sector = sector;
        if (industry) query.industry = industry;
        if (index) query.index = index;
        if (segment) query.segment = segment;

        // Fetch all that match filters
        const stocks = await StaticStock.find(query).lean(); // plain JS objects

        // Extract only latest score and required fields
        const result = stocks.map((stock) => {
            const latestScore = stock.finalScores?.length
                ? stock.finalScores.reduce((a, b) => (a.date > b.date ? a : b))
                : null;

            return {
                symbol: stock.symbol,
                sector: stock.sector,
                industry: stock.industry,
                segment: stock.segment,
                finalScores: latestScore ? [latestScore] : [],
            };
        });

        // Sort by latest score date descending (newest first)
        result.sort((a, b) => {
            const dateA = new Date(a.finalScores[0]?.date || 0).getTime();
            const dateB = new Date(b.finalScores[0]?.date || 0).getTime();
            return dateB - dateA;
        });

        await redisClient?.set(cacheKey, JSON.stringify(result), "EX", CACHE_TTL);
        return result;
    }
};
