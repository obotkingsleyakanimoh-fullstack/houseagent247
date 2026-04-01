import express from "express";

const router = express.Router();

// ================= STATES =================
router.get("/states", async (req, res) => {
  try {
    const response = await fetch(
      "https://nga-states-lga.onrender.com/api/states"
    );

    const data = await response.json();

    res.json(data);

  } catch (err) {
    console.error("States error:", err.message);
    res.status(500).json({ error: "Failed to fetch states" });
  }
});

// ================= LGAs =================
router.get("/lgas/:state", async (req, res) => {
  try {
    const state = req.params.state;

    const response = await fetch(
      `https://nga-states-lga.onrender.com/api/lgas?state=${state}`
    );

    const data = await response.json();

    res.json(data);

  } catch (err) {
    console.error("LGA error:", err.message);
    res.status(500).json({ error: "Failed to fetch LGAs" });
  }
});

export default router;