import express from "express";
import multer from "multer";
import { summarizePDF } from "../controllers/pdfController.js";

const router = express.Router();

const upload = multer({ dest: "uploads/" });

router.post("/", upload.single("file"), summarizePDF);

export default router;