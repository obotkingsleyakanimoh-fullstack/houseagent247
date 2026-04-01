import express from "express";
import House from "../models/House.js";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


/* ================= MULTER STORAGE ================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // folder
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

/* ================= ADD HOUSE ================= */
router.post("/", upload.array("images", 5), async (req, res) => {
  try {
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No images uploaded" });
    }

    // 👉 Save file paths instead of cloudinary URLs
    const imagePaths = files.map(file => `/uploads/${file.filename}`);

    const house = await House.create({
      ...req.body,
      images: imagePaths,
    });

    res.json(house);

  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    res.status(500).json({ error: "Upload failed" });
  }
});

/* ================= GET HOUSES ================= */
router.get("/", async (req, res) => {
  try {
    const { state, lga, lcda } = req.query;

    const filter = {};

    if (state) filter.state = state;
    if (lga) filter.lga = lga;
    if (lcda) filter.lcda = lcda;

    const houses = await House.find(filter).sort({ createdAt: -1 });

    res.json(houses);
  } catch (err) {
    console.error("FETCH ERROR:", err);
    res.status(500).json({ error: "Failed to fetch houses" });
  }
});

export default router;