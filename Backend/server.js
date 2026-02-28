import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import multer from "multer";
import axios from "axios";
import PDFParser from "pdf2json";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

/* ===========================
   MONGODB CONNECTION
=========================== */
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected ✅"))
.catch((err) => console.log("Mongo Error:", err));

/* ===========================
   USER SCHEMA
=========================== */
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String
});

const User = mongoose.model("User", userSchema);

/* ===========================
   NOTE SCHEMA (USER-WISE)
=========================== */
const noteSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    userId: String
  },
  { timestamps: true }
);

const Note = mongoose.model("Note", noteSchema);

/* ===========================
   AUTH MIDDLEWARE
=========================== */
const authMiddleware = (req, res, next) => {

  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const verified = jwt.verify(token, "secretkey");
    req.userId = verified.id;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }

};

/* ===========================
   REGISTER
=========================== */
app.post("/api/register", async (req, res) => {

  const { name, email, password } = req.body;

  try {

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword
    });

    await newUser.save();

    res.json({ message: "User Registered Successfully ✅" });

  } catch (error) {
    res.status(500).json({ message: "Registration Failed" });
  }

});

/* ===========================
   LOGIN
=========================== */
app.post("/api/login", async (req, res) => {

  const { email, password } = req.body;

  try {

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid Email" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Password" });
    }

    const token = jwt.sign(
      { id: user._id },
      "secretkey",
      { expiresIn: "1d" }
    );

    res.json({ token });

  } catch (error) {
    res.status(500).json({ message: "Login Failed" });
  }

});

/* ===========================
   CHAT ROUTE
=========================== */
app.post("/api/chat", async (req, res) => {

  const { message } = req.body;

  try {

    const response = await axios.post(
      "http://localhost:11434/api/generate",
      {
        model: "phi3",
        prompt: message,
        stream: false
      }
    );

    res.json({ reply: response.data.response });

  } catch (error) {
    res.json({ reply: "Ollama not running 🚫" });
  }

});

/* ===========================
   QUIZ ROUTE
=========================== */
app.post("/api/quiz", async (req, res) => {

  const { topic, count } = req.body;

  const prompt = `
Generate ${count} multiple choice questions about ${topic}.
Format strictly like:

Q1. Question text
A. Option 1
B. Option 2
C. Option 3
D. Option 4
Answer: A
`;

  try {

    const response = await axios.post(
      "http://localhost:11434/api/generate",
      {
        model: "phi3",
        prompt,
        stream: false
      }
    );

    const text = response.data.response;
    const blocks = text.split("Q").filter(Boolean);

    const questions = blocks.map(block => {

      const lines = block.split("\n").filter(Boolean);

      const question = lines[0]
        .replace(/^\d+\.?\s*/, "")
        .trim();

      const options = lines
        .filter(line =>
          line.startsWith("A.") ||
          line.startsWith("B.") ||
          line.startsWith("C.") ||
          line.startsWith("D.")
        )
        .map(line => line.substring(3).trim());

      const answerLine = lines.find(line =>
        line.toLowerCase().includes("answer")
      );

      let answer = "";

      if (answerLine) {
        const letter = answerLine.split(":")[1]?.trim();
        if (letter === "A") answer = options[0];
        if (letter === "B") answer = options[1];
        if (letter === "C") answer = options[2];
        if (letter === "D") answer = options[3];
      }

      return { question, options, answer };

    });

    res.json({ questions });

  } catch (error) {

    res.json({
      questions: [
        {
          question: `What is ${topic}?`,
          options: ["Option A", "Option B", "Option C", "Option D"],
          answer: "Option A"
        }
      ]
    });

  }

});

/* ===========================
   NOTES CRUD (USER-WISE)
=========================== */

app.get("/api/notes", authMiddleware, async (req, res) => {

  const notes = await Note.find({ userId: req.userId })
                          .sort({ createdAt: -1 });

  res.json(notes);
});

app.post("/api/notes", authMiddleware, async (req, res) => {

  const { title, description } = req.body;

  const newNote = new Note({
    title,
    description,
    userId: req.userId
  });

  await newNote.save();

  res.json(newNote);
});

app.put("/api/notes/:id", authMiddleware, async (req, res) => {

  const updated = await Note.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body,
    { new: true }
  );

  res.json(updated);
});

app.delete("/api/notes/:id", authMiddleware, async (req, res) => {

  await Note.findOneAndDelete({
    _id: req.params.id,
    userId: req.userId
  });

  res.json({ message: "Deleted Successfully" });
});

/* ===========================
   PDF SUMMARY
=========================== */

const upload = multer({ dest: "uploads/" });

app.post("/api/summary", upload.single("file"), async (req, res) => {

  if (!req.file) {
    return res.json({ summary: "No file uploaded 🚫" });
  }

  try {

    const pdfParser = new PDFParser();

    pdfParser.on("pdfParser_dataReady", async pdfData => {

      let text = "";

      pdfData.Pages.forEach(page => {
        page.Texts.forEach(textItem => {
          textItem.R.forEach(r => {
            text += decodeURIComponent(r.T) + " ";
          });
        });
      });

      const extractedText = text.substring(0, 1500);

      const response = await axios.post(
        "http://localhost:11434/api/generate",
        {
          model: "phi3",
          prompt: `Summarize this academic content in 6-8 lines:\n\n${extractedText}`,
          stream: false
        }
      );

      res.json({ summary: response.data.response });

    });

    pdfParser.loadPDF(req.file.path);

  } catch (error) {

    res.json({ summary: "PDF processing failed 🚫" });

  }

});

/* ===========================
   SERVER START
=========================== */
app.listen(5000, () => {
  console.log("Server Running on Port 5000 🚀");
});