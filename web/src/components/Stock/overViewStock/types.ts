// components/stocks/StockTable/types.ts

export interface FinalScore {
    date: string;
    score: number;
}

export interface Stock {
    symbol: string;
    sector: string;
    industry: string;
    segment: string;
    finalScores?: FinalScore[];
    averageScore?: number;
    date?: string;
}


export interface FinalScoreRaw {
    date: string;
    score: number;
}

export interface RawStock {
    symbol: string;
    sector: string;
    industry: string;
    segment: string;
    finalScores: FinalScoreRaw[];
}



