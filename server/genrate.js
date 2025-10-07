import * as XLSX from "xlsx";
import fs from "fs";

const data = [
    { symbol: "RELIANCE", score: 3.45 },
    { symbol: "TCS", score: 2.97 },
    { symbol: "INFY", score: 3.17 },
    { symbol: "HDFCBANK", score: 2.92 },
    { symbol: "ICICIBANK", score: 3.08 },
];

const worksheet = XLSX.utils.json_to_sheet(data);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, "Scores");

// Write Excel file
XLSX.writeFile(workbook, "test_scores.xlsx");

console.log("✅ test_scores.xlsx created!");
