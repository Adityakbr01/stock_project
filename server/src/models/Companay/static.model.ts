// models/StaticStock.ts
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IFinalScore {
    date: string; // e.g. "2025-01-01"
    score: number; // 0–5
}

export interface IStaticStock extends Document {
    symbol: string;
    index?: string; // some have MIDCAP, some empty
    sector: string;
    industry: string;
    segment: string;
    finalScores: IFinalScore[];
    lastUpdated?: Date;
}

const FinalScoreSchema = new Schema<IFinalScore>(
    {
        date: { type: String, required: true, index: true },
        score: { type: Number, required: true, min: 0, max: 20 },
    },
    { _id: false }
);

const StaticStockSchema = new Schema<IStaticStock>(
    {
        symbol: { type: String, required: true, unique: true, uppercase: true, index: true },
        index: { type: String, default: null, index: true },
        sector: { type: String, required: true, index: true },
        industry: { type: String, required: true, index: true },
        segment: { type: String, required: true, index: true },
        finalScores: { type: [FinalScoreSchema], default: [] },
        lastUpdated: { type: Date, default: Date.now },
    },
    {
        timestamps: true,
    }
);

// 🔹 Compound Index for performance (frequent filtering by sector/industry)
StaticStockSchema.index({ sector: 1, industry: 1 });
StaticStockSchema.index({ "finalScores.date": 1 });
StaticStockSchema.index({ segment: 1 });
StaticStockSchema.index({ index: 1 });

export const StaticStock: Model<IStaticStock> =
    mongoose.models.StaticStock || mongoose.model<IStaticStock>("StaticStock", StaticStockSchema);
