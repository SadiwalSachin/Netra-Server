import { PDFParse } from "pdf-parse";
import { llm } from "./llm.js";

const extractDataFromPDF = async (req, res) => {
  console.log("POST request received for /extract-text");

  if (!req.file) {
    console.log("no file is there");

    return res.status(400).json({
      success: false,
      error: "No file uploaded",
    });
  }

  console.log("req.file", req.file);

  const uploadedPath = req.file.path;
  console.log("Uploaded file path:", uploadedPath);

  try {
    // Read file buffer

    const parser = new PDFParse({ url: req.file.path });
    const result = await parser.getText();

    console.log("result", result);

    const textArray = result.pages;

    let text = "";

    textArray.forEach((item) => {
      text = item.text;
    });

    console.log("pdf data is", text);

    // Cleanup uploaded file
    try {
      fs.unlinkSync(uploadedPath);
      console.log("Cleaned up file:", uploadedPath);
    } catch (cleanupErr) {
      console.warn("Failed to delete uploaded file:", cleanupErr.message);
    }

    return res.json({
      success: true,
      text: text || "",
      numPages: result.pages.length ?? null,
    });
  } catch (err) {
    // Cleanup on error
    try {
      if (fs.existsSync(uploadedPath)) {
        fs.unlinkSync(uploadedPath);
      }
    } catch (cleanupErr) {
      console.warn("Cleanup failed after error:", cleanupErr.message);
    }

    console.error("Error extracting PDF text:", err);
    return res.status(500).json({
      success: false,
      error: "Failed to extract text",
      details: err.message,
    });
  }
};

const uploadPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("file has came", req.file);

    const buffer = fs.readFileSync(req.file.path);

    console.log("pdf buffer", buffer);

    // ✅ Parse PDF - Changed function call
    const data = await PDFParse(buffer);

    console.log("data after the conversion", data);

    res.json({
      success: true,
      text: data.text,
      pages: data.numpages,
    });

    // Delete file after reading
    fs.unlinkSync(req.file.path);
  } catch (err) {
    console.error("Error in /upload-pdf:", err);

    // Try to cleanup file
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupErr) {
        console.warn("Cleanup error:", cleanupErr.message);
      }
    }

    res.status(500).json({
      error: "Failed to process PDF",
      details: err.message,
    });
  }
};

const testGET = async (req, res) => {
  res.json({
    success: true,
    message: "GET request is working!",
    data: { name: "Sachin", role: "Developer" },
  });
};

const testPOST = async (req, res) => {
  console.log("POST Body:", req.body);
  res.json({
    success: true,
    message: "POST request received!",
    received: req.body,
  });
};

const getDataFromAI = async (req, res) => {
  try {
    const { userQuery } = req.body;
    console.log("User Query:", userQuery);

    const prompt = `
You are an assistant helping a blind person.
Your response will be converted into Braille.
Keep the language simple, short, and clear.
Limit your response to 50 words.
User question: ${userQuery}
`;

    const result = await llm.invoke(prompt);

    console.log("result",result);
    
    return res.status(200).json({
      success: true,
      response: result?.content,
    });
  } catch (error) {
    console.error("AI Error:", error);
    return res.status(500).json({
      success: false,
      message: "AI processing failed",
    });
  }
};

export { extractDataFromPDF, uploadPDF, testPOST, testGET, getDataFromAI };
