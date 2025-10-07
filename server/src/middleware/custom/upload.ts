// middlewares/upload.ts
import multer from "multer";
import path from "path";

// Store in memory
const storage = multer.memoryStorage();

export const uploadFile = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (ext === ".xlsx" || ext === ".xls" || ext === ".csv") {
            cb(null, true);
        } else {
            cb(new Error("Only Excel or CSV files are allowed"));
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});
