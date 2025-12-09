import { Router } from "express";
import { upload } from "./multer.middleware.js";
import { extractDataFromPDF, testGET, testPOST, uploadPDF , getDataFromAI } from "./controller.js";

const router = Router();

// Health check
router.get("/", (req, res) => {
  res.json({ ok: true, message: "PDF extraction server is running" });
});

router.get("/test-get", testGET )

router.post("/test-post",testPOST)

router.post("/extract-text", upload.single("pdfFile"),extractDataFromPDF)

router.post("/upload-file",upload.single("pdfFile"),uploadPDF)

router.post("/ask-ai",getDataFromAI)

export default router;