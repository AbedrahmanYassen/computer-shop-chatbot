import dotenv from "dotenv";
import express from "express";
import path from "path";
import multer from "multer";
import fs from "fs";
import OpenAI from "openai";
import mongoose from "mongoose";
import { SessionMemory } from "./models/short_term_memory.js";
import { fileURLToPath } from "url";
import { dirname } from "path";
import cookieParser from "cookie-parser";
import { randomUUID } from "crypto";
import { extractNewInfo } from "./helpers.js";
import { run } from "./ai.js";
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const uploads = multer({ dest: "uploads/" });

if (!process.env.OpenRouter_API_KEY) {
  console.error("Error: env file is missing the API KEY");
  process.exit(1);
}

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/computer-shop";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected Successfully!");
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err.message);
    process.exit(1);
  });

const openai = new OpenAI({
  apiKey: process.env.OpenRouter_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "http://localhost",
  },
});

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());

// const SESSION_COOKIE_NAME = "sv_session_id";

// const assignAnonymousUserId = async (req, res, next) => {
//   if (!req.cookies[SESSION_COOKIE_NAME]) {
//     const uniqueId = randomUUID();

//     res.cookie(SESSION_COOKIE_NAME, uniqueId, {
//       maxAge: 1000 * 60 * 60 * 24 * 7,
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "lax",
//     });

//     req.anonymousUserId = uniqueId;
//   } else {
//     req.anonymousUserId = req.cookies[SESSION_COOKIE_NAME];
//   }
//   next();
// };

// app.use(assignAnonymousUserId);

app.post("/api/chat", uploads.single("file"), async (req, res) => {
  // const anonymousUserId = req.anonymousUserId;
  // const userObject = await SessionMemory.findOne({ userId: anonymousUserId });
  // if (userObject) {
  //   console.log("Found existing user session:", anonymousUserId);
  // } else {
  //   console.log("Creating new user session:", anonymousUserId);
  //   const newUserMemory = new SessionMemory({ userId: anonymousUserId });
  //   userObject = newUserMemory;
  //   await newUserMemory.save();
  // }
  // const context = userObject.context;

  const userInput =req.body.msg ;
  console.log("User Input: ", userInput); 
  const file = req.file;

  try {
    if (file) {
      fs.readFileSync(file.path).toString("base64");
    }

    const response = await  run(userInput );
    console.log("AI Response: ", response);
    res.send(response);

  } catch (error) {
    console.error("Error generating response: ", error);
    res.status(500).send("An error occurred while generating the response");
  } finally {
    if (file) {
      fs.unlinkSync(file.path);
    }
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
