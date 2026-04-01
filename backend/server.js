import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import locationRoutes from "./routes/locationRoutes.js";
import houseRoutes from "./routes/houseRoutes.js";
import mongoose from "mongoose";
// 👇 AFTER dotenv


// ✅ Fix __dirname (ESM)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/locations", locationRoutes);
app.use("/api/houses", houseRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));



// ✅ SERVE FRONTEND (correct path)
app.use(express.static(path.join(__dirname, "../frontend")));

// ================= API ROUTES =================

// Test route
app.get("/api/test", (req, res) => {
  res.json({ message: "Housing API working ✅" });
});

// 👉 (IMPORTANT) Your location routes will go here later
// app.use("/api/locations", locationRoutes);

// ================= FRONTEND ROUTES =================

// Homepage ONLY (do not break API)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Optional: handle other frontend routes (like rent.html)
app.get("/rent", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/rent.html"));
});

// ================= START SERVER =================

const PORT = 4000;

app.listen(PORT, () => {
  console.log(`🚀 Housing app running on http://localhost:${PORT}`);
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected ✅"))
  .catch(err => console.error(err));