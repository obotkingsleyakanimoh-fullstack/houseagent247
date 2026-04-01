import express from "express";
import nigeriaLocations from "../src/nigeriaLocations.js";

const router = express.Router();

/* ================= STATES ================= */
router.get("/states", (req, res) => {
  res.json(Object.keys(nigeriaLocations));
});


/* ================= LGAs ================= */
router.get("/lgas/:state", (req, res) => {
  const state = decodeURIComponent(req.params.state);

  const stateData = nigeriaLocations[state];

  if (!stateData) {
    return res.status(404).json({ error: "State not found" });
  }

  // ✅ ALL states now follow same structure (object)
  const lgas = Object.keys(stateData);

  res.json(lgas);
});


/* ================= LCDA / AREAS ================= */
router.get("/lcda/:state/:lga", (req, res) => {
  const state = decodeURIComponent(req.params.state);
  const lga = decodeURIComponent(req.params.lga);

  const stateData = nigeriaLocations[state];

  if (!stateData) {
    return res.status(404).json({ error: "State not found" });
  }

  // 🔍 Normalize key (handles spaces vs no spaces)
  const foundKey = Object.keys(stateData).find(
    key => key.toLowerCase() === lga.toLowerCase()
  );

  if (!foundKey) {
    return res.json([]); // no areas
  }

  const areas = stateData[foundKey] || [];

  res.json(areas);
});

export default router;