import axios from "axios";
import Quiz from "../models/Quiz.js";

export const generateQuiz = async (req, res, next) => {
  try {
    const { topic } = req.body;

    const prompt = `
Generate 5 multiple choice questions (MCQs) on ${topic}.
Format:
Question:
A)
B)
C)
D)
Correct Answer:
`;

    const response = await axios.post(
      "http://localhost:11434/api/generate",
      {
        model: "phi3",
        prompt: prompt,
        stream: false
      }
    );

    const quiz = await Quiz.create({
      topic,
      questions: response.data.response
    });

    res.json(quiz);

  } catch (error) {
    next(error);
  }
};