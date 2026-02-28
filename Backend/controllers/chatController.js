import Chat from "../models/Chat.js";


export const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    const response = await openai.chat.completions.create({
      model: "phi3",
      messages: [{ role: "user", content: message }]
    });

    const aiText = response.choices[0].message.content;

    const chat = await Chat.create({
      userMessage: message,
      aiResponse: aiText
    });

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};