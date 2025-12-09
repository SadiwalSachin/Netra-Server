import express from "express";
import cors from "cors";
import multer from "multer";
import router from "./routes.js";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors({
  origin: "*"
}));
app.use(express.json());


// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Global error handler:", err);
  
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ 
        success: false, 
        error: "File too large. Maximum size is 50MB" 
      });
    }
  }
  
  res.status(500).json({ 
    success: false, 
    error: err.message || "Internal server error" 
  });
});


app.use("/",router);
// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`PDF Extraction Server running on port ${PORT}`);
});