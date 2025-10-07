import { staticStockController } from "@/controllers/staticStock.controller";
import { uploadFile } from "@/middleware/custom/upload";
import { Router } from "express";

const router = Router();

//filtering
router.get("/filter", staticStockController.getFiltered); //tested
router.get("/by-date", staticStockController.getByDate); //tested
router.get("/latest", staticStockController.getLatest); //tested


router.get("/", staticStockController.getAll); //tested
router.get("/:symbol", staticStockController.getBySymbol);  //tested

router.post("/", staticStockController.create);
router.put("/:symbol", staticStockController.update);
router.delete("/:symbol", staticStockController.delete);

// Add/update a daily score
router.post("/:symbol/score", staticStockController.addOrUpdateScore);
router.post("/bulk-upload", uploadFile.single("file"), staticStockController.bulkUploadScores);




export default router;
