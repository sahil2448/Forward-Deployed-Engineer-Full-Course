import express from "express";

import {
  calculate,
  currentWeather,
  getExchangeRate,
  createDirectory,
  writeFile,
  readFile,
  listFiles,
  chat,
  generateWebsite,
} from "./index.js";

const app = express();

app.use(express.json());

// Functions that can be tested through the API
const functions = {
  calculate,
  currentWeather,
  getExchangeRate,
  createDirectory,
  writeFile,
  readFile,
  listFiles,

  chat: ({ message }) => chat(message),
  generateWebsite: ({ message }) => generateWebsite(message),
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

app.listen(3001, "127.0.0.1", () => {
  console.log("Server running at http://localhost:3001");
});
