import { redisClient } from "@/lib/redis";
import { IFinalScore, IStaticStock, StaticStock } from "@/models/Companay/static.model";
import logger from "@/utils/logger";
import { CacheUtil } from "@/utils/redis/dataCacheKey"; // Add import for CacheUtil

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

export const allDataCacheKey = "static:all";

export interface StockFilters {
    sector?: string;
    industry?: string;
    segment?: string;
    minScore?: number;
    maxScore?: number;
}

export interface PaginatedStocks {
    data: any[];
    total: number;
    page: number;
    limit: number;
}

export const staticStockService = {
    async getAll(): Promise<IStaticStock[]> {
        const cached = await CacheUtil.get<IStaticStock[]>("all");
        if (cached) {
            logger.info("Cache hit for static:all");
            return cached;
        }
        const data = await StaticStock.find().lean() as unknown as IStaticStock[];
        await CacheUtil.set("all", data, CACHE_TTL);
        return data;
    },
    async getBySymbol(symbol: string): Promise<IStaticStock | null> {
        const upperSymbol = symbol.toUpperCase();
        const cached = await CacheUtil.get<IStaticStock>("symbol", upperSymbol);
        if (cached) return cached;

        const data = await StaticStock.findOne({ symbol: upperSymbol }).lean() as unknown as IStaticStock | null;
        if (data)
            await CacheUtil.set("symbol", upperSymbol, data, CACHE_TTL);
        return data;
    },
    async create(payload: Partial<IStaticStock>): Promise<IStaticStock> {
        const stock = await StaticStock.create(payload);
        await CacheUtil.revalidateAfterBulkUpdate(undefined, [payload.symbol as string]);
        return stock;
    },
    async update(symbol: string, updates: Partial<IStaticStock>): Promise<IStaticStock | null> {
        const stock = await StaticStock.findOneAndUpdate(
            { symbol: symbol.toUpperCase() },
            updates,
            { new: true }
        );
        if (stock) {
            await CacheUtil.revalidateAfterBulkUpdate(undefined, [symbol]);
        }
        return stock;
    },
    async delete(symbol: string): Promise<boolean> {
        const result = await StaticStock.deleteOne({ symbol: symbol.toUpperCase() });
        if (result.deletedCount > 0) {
            await CacheUtil.revalidateAfterBulkUpdate(undefined, [symbol]);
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

        await CacheUtil.revalidateAfterBulkUpdate(date, [symbol]);
        return stock;
    },
    //filtering
    async getByDateRange(
        fromDate: string,
        toDate: string,
        page = 1,
        limit = 50,
        filters: StockFilters = {},
        sort: Record<string, 1 | -1> = {}
    ): Promise<PaginatedStocks> {
        const cacheKey = JSON.stringify({ fromDate, toDate, page, limit, filters, sort });
        const cached = await CacheUtil.get<PaginatedStocks>("dateRange", cacheKey);
        if (cached) return cached;

        // Initial match — only stocks that have some score in the date range
        const query: Record<string, any> = {
            finalScores: {
                $elemMatch: {
                    date: { $gte: fromDate, $lte: toDate }
                }
            }
        };

        if (filters.sector) query.sector = filters.sector;
        if (filters.industry) query.industry = filters.industry;
        if (filters.segment) query.segment = filters.segment;

        const total = await StaticStock.countDocuments(query);

        const pipeline: any[] = [
            { $match: query },
            {
                $project: {
                    _id: 0,
                    symbol: 1,
                    sector: 1,
                    industry: 1,
                    segment: 1,
                    finalScores: {
                        $filter: {
                            input: "$finalScores",
                            as: "score",
                            cond: {
                                $and: [
                                    { $gte: ["$$score.date", fromDate] },
                                    { $lte: ["$$score.date", toDate] },
                                    ...(filters.minScore !== undefined ? [{ $gte: ["$$score.score", filters.minScore] }] : []),
                                    ...(filters.maxScore !== undefined ? [{ $lte: ["$$score.score", filters.maxScore] }] : [])
                                ]
                            }
                        }
                    },

                }
            },
            // ✅ remove empty finalScores arrays
            {
                $match: {
                    finalScores: { $ne: [], $exists: true }
                }
            },
            ...(Object.keys(sort).length > 0 ? [{ $sort: sort }] : []),
            { $skip: (page - 1) * limit },
            { $limit: limit }
        ];

        const data = await StaticStock.aggregate(pipeline);

        const result = { data, total, page, limit };
        await CacheUtil.set("dateRange", cacheKey, result, CACHE_TTL);

        return result;
    }
    ,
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

        const cached = await CacheUtil.get<Partial<IStaticStock>[]>("filter", filters);
        if (cached) return cached;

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

        await CacheUtil.set("filter", filters, data, CACHE_TTL);

        return data;
    },
    async getLatest(filters: Partial<FilterOptions>): Promise<any[]> {
        const cached = await CacheUtil.get<any[]>("latest", filters);
        if (cached) return cached;

        const { symbols, sector, industry, index, segment } = filters;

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

        await CacheUtil.set("latest", filters, result, CACHE_TTL);
        return result;
    },
    //bulk update
    async bulkUploadScores(rows: { symbol?: string; score?: number }[], date: string) {
        const validRows: { symbol: string; score: number }[] = [];
        const invalidRows: { symbol?: string; score?: number; reason: string }[] = [];

        // Pre-validation
        const seen = new Set<string>();
        for (const row of rows) {
            const symbol = row.symbol?.toUpperCase();
            const score = row.score;

            if (!symbol || typeof score !== "number") {
                invalidRows.push({ ...row, reason: "Missing symbol or score" });
                continue;
            }

            if (score < 0 || score > 5) {
                invalidRows.push({ ...row, reason: "Score out of range 0-5" });
                continue;
            }

            if (seen.has(symbol)) {
                invalidRows.push({ ...row, reason: "Duplicate symbol in sheet" });
                continue;
            }

            seen.add(symbol);
            validRows.push({ symbol, score });
        }

        if (!validRows.length) return { added: 0, skipped: 0, invalidRows };

        // Prepare bulk operations
        const bulkOps = validRows.map((row) => ({
            updateOne: {
                filter: { symbol: row.symbol, "finalScores.date": { $ne: date } }, // skip if already exists
                update: {
                    $push: { finalScores: { date, score: row.score } as IFinalScore },
                    $set: { lastUpdated: new Date() },
                },
                upsert: false,
            },
        }));

        const bulkResult = await StaticStock.bulkWrite(bulkOps);

        // Clear today’s cache
        await CacheUtil.revalidateAfterBulkUpdate(date, validRows.map(r => r.symbol));

        return {
            added: bulkResult.modifiedCount,
            skipped: validRows.length - bulkResult.modifiedCount,
            invalidRows,
        };
    },
};