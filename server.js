require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 5000;
const chatSchema = new mongoose.Schema({
    conversationId: {
  type: String,
  required: true,
},
  userMessage: {
    type: String,
    required: true,
  },
  aiReply: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Chat = mongoose.model("Chat", chatSchema);

// Allows the server to read JSON request bodies
app.use(express.json());
app.use(express.static("public"));

// POST endpoint for chatbot messages
app.post("/api/chat", async (req, res) => {
  const userMessage = req.body.message;
  const conversationId = req.body.conversationId || "default";

  if (!userMessage || userMessage.trim() === "") {
    return res.status(400).json({
      error: "Message is required",
    });
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "x-goog-api-key": process.env.GEMINI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: userMessage,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Gemini API error",
        details: data,
      });
    }


      const aiReply =
  data.candidates[0].content.parts[0].text;

await Chat.create({
  conversationId: conversationId,
  userMessage: userMessage,
  aiReply: aiReply,
});

res.json({
  reply: aiReply,
  conversationId: conversationId,
});

    res.json({
      reply: aiReply,
    });
  } catch (error) {
    res.status(500).json({
      error: "Server error",
      message: error.message,
    });
  }
});
// Get chat history
app.get("/api/chats", async (req, res) => {
  try {
    const conversationId = req.query.conversationId;

const filter = conversationId
  ? { conversationId: conversationId }
  : {};

const chats = await Chat.find(filter)
  .sort({ createdAt: 1 });
    res.json(chats);
  } catch (error) {
    res.status(500).json({
      error: "Could not load chat history",
      message: error.message,
    });
  }
});
// Start the server
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB connection failed:", error.message);
  });