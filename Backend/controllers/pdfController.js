import fs from "fs";
import { createRequire } from "module";
import axios from "axios";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

export const summarizePDF = async (req, res, next) => {
  try {
    const file = req.file;

    const dataBuffer = fs.readFileSync(file.path);
    const pdfData = await pdf(dataBuffer);

    const response = await axios.post(
      "http://localhost:11434/api/generate",
      {
        model: "phi3",
        prompt: `Summarize this text:\n${pdfData.text}`,
        stream: false
      }
    );

    res.json({ summary: response.data.response });

  } catch (error) {
    next(error);
  }
};