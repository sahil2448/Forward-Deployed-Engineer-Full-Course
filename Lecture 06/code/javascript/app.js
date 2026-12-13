import "dotenv/config";
import express from "express";

import { ChatController } from "./ChatController.js";
import { ChatService } from "./ChatService.js";

const app = express();

app.use(express.json());

const chatService = new ChatService();
const chatController = new ChatController(chatService);

export function chat(message) {
  return chatController.chat(message);
}

// Function registry
const functions = {
  chat: async (body) => {
    let response = "";

    for await (const chunk of chat(body.message)) {
      response += chunk;
    }

    return response;
  },
};

// Generic testing endpoint
app.post("/test/:functionName", async (req, res) => {
  try {
    const { functionName } = req.params;

    const selectedFunction = functions[functionName];

    if (!selectedFunction) {
      return res.status(404).json({
        success: false,
        message: "Function not found",
      });
    }

    const result = await selectedFunction(req.body);

    res.json({
      success: true,
      function: functionName,
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.post("/test/chat/stream", async (req, res) => {
  try {
    const { message } = req.body;

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("X-Accel-Buffering", "no");

    for await (const chunk of chat(message)) {
      if (res.destroyed) break;

      res.write(chunk);
    }

    if (!res.destroyed) {
      res.end();
    }
  } catch (error) {
    console.error(error);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    } else if (!res.destroyed) {
      res.end();
    }
  }
});

app.listen(3001, "127.0.0.1", () => {
  console.log("Server running at http://localhost:3001");
});
