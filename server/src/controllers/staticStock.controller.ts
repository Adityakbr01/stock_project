import { FilterOptions, staticStockService, StockFilters } from "@/services/staticStock.service";
import { ApiError } from "@/utils/ApiError";
import { ApiResponder } from "@/utils/response";
import { wrapAsync } from "@/utils/wrapAsync";
import { Request, Response } from "express";
import * as XLSX from "xlsx";


export const staticStockController = {
    getAll: wrapAsync(async (req: Request, res: Response) => {
        const data = await staticStockService.getAll();
        ApiResponder.success(res, 200, "Success", data);
    }),
    getBySymbol: wrapAsync(async (req, res) => {
        const symbol = req.params.symbol!;
        const data = await staticStockService.getBySymbol(symbol);
        if (!data) throw new ApiError(404, "Stock not found");
        ApiResponder.success(res, 200, "Success", data);
    }),
    create: wrapAsync(async (req: Request, res: Response) => {
        const stock = await staticStockService.create(req.body);
        ApiResponder.success(res, 201, "Stock created successfully", stock);
    }),
    update: wrapAsync(async (req, res) => {
        const symbol = req.params.symbol!;
        const stock = await staticStockService.update(symbol, req.body);
        if (!stock) throw new ApiError(404, "Stock not found");
        ApiResponder.success(res, 200, "Stock updated successfully", stock);
    }),
    delete: wrapAsync(async (req: Request, res: Response) => {
        const { symbol } = req.params;
        if (!symbol) throw new ApiError(400, "Symbol parameter is required");

        const deleted = await staticStockService.delete(symbol);
        if (!deleted) throw new ApiError(404, "Stock not found");

        ApiResponder.success(res, 200, "Deleted successfully", {});
    }),
    addOrUpdateScore: wrapAsync(async (req, res) => {
        const symbol = req.params.symbol!;
        const { date, score } = req.body;
        const stock = await staticStockService.addOrUpdateScore(symbol, date, score);
        if (!stock) throw new ApiError(404, "Stock not found");
        ApiResponder.success(res, 200, "Score added/updated successfully", stock);
    }),
    // filtering
    getByDate: wrapAsync(async (req: Request, res: Response) => {
        // ✅ Properly typecast query params
        const {
            fromDate,
            toDate,
            page = "1",
            limit = "50",
            sector,
            industry,
            segment,
            sortField,
            sortOrder
        } = req.query as {
            fromDate?: string;
            toDate?: string;
            page?: string;
            limit?: string;
            sector?: string;
            industry?: string;
            segment?: string;
            sortField?: string;
            sortOrder?: string;
        };

        console.log("req.query", req.query)

        // 🛡️ Validate required `fromDate`
        if (!fromDate) {
            throw new ApiError(400, "fromDate query parameter is required");
        }

        const pageNumber = parseInt(page, 10);
        const pageSize = parseInt(limit, 10);

        // 📅 If no toDate provided, use current date
        const toDateStr = toDate ?? new Date().toISOString().split("T")[0];

        // 🧭 Normalize filters
        const filters: StockFilters = {
            sector,
            industry,
            segment
        };

        // 🧭 Build sort object
        const sort: Record<string, 1 | -1> = {};
        if (sortField && sortOrder) {
            sort[sortField] = sortOrder === "asc" ? 1 : -1;
        }

        // 🚀 Call service
        const data = await staticStockService.getByDateRange(
            fromDate ?? "",
            toDateStr ?? "",
            pageNumber,
            pageSize,
            filters,
            sort
        );


        // ✅ Send response
        res.status(200).json({
            data: data.data,
            total: data.total,
            page: data.page,
            limit: data.limit
        });
    }),
    getFiltered: wrapAsync(async (req: Request, res: Response) => {
        const {
            from,
            to,
            symbols,
            sector,
            industry,
            index,
            segment,
            page,
            limit,
            sortBy,
            sortOrder,
        } = req.query;

        console.log("filters", req.query)


        // Normalize query params
        const filters: FilterOptions = {
            from: typeof from === "string" ? from : undefined,
            to: typeof to === "string" ? to : undefined,
            symbols: symbols
                ? (Array.isArray(symbols)
                    ? symbols.map((s) => s.toString())
                    : symbols.toString().split(","))
                : undefined,
            sector: typeof sector === "string" ? sector : undefined,
            industry: typeof industry === "string" ? industry : undefined,
            index: typeof index === "string" ? index : undefined,
            segment: typeof segment === "string" ? segment : undefined,
            page: page ? parseInt(page.toString()) : 1,
            limit: limit ? parseInt(limit.toString()) : 20,
            sortBy: sortBy === "latestScore" ? "latestScore" : "symbol", // ✅ cast to union
            sortOrder: sortOrder === "desc" ? "desc" : "asc", // ✅ cast to union
        };

        console.log("filters 1", filters)

        const data = await staticStockService.getFiltered(filters);
        ApiResponder.success(res, 200, "Filtered stocks fetched successfully", data);
    }),
    getLatest: wrapAsync(async (req: Request, res: Response) => {
        const { sector, industry, index, segment, symbols } = req.query;

        const filters = {
            sector: typeof sector === "string" ? sector : undefined,
            industry: typeof industry === "string" ? industry : undefined,
            index: typeof index === "string" ? index : undefined,
            segment: typeof segment === "string" ? segment : undefined,
            symbols: symbols
                ? (Array.isArray(symbols)
                    ? symbols.map((s) => s.toString())
                    : symbols.toString().split(","))
                : undefined,
        };

        const data = await staticStockService.getLatest(filters);
        ApiResponder.success(res, 200, "Latest stock data fetched successfully", data);
    }),
    //Bulk update daily
    bulkUploadScores: wrapAsync(async (req, res) => {
        if (!req.file) throw new ApiError(400, "File is required");

        // Parse workbook
        const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) throw new ApiError(400, "No sheets found in Excel file");

        const sheet = workbook.Sheets[sheetName];
        if (!sheet) throw new ApiError(400, "Invalid sheet data");

        // Convert to JSON
        const rows: { symbol?: string; score?: number }[] = XLSX.utils.sheet_to_json(sheet);
        if (!rows.length) throw new ApiError(400, "File is empty");

        // Today date string
        const today = new Date().toISOString().split("T")[0] as string;

        // Call service for processing
        const result = await staticStockService.bulkUploadScores(rows, today);

        ApiResponder.success(res, 200, "Scores processed successfully", result);
    }),
};