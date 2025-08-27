const express = require("express");
const Trip = require("../models/Trip");

const router = express.Router();

// Get all trips for the logged-in user
router.get("/", async (req, res) => {
  if (!req.session.user) return res.status(401).json({ success: false });
  const trips = await Trip.find({ userEmail: req.session.user.email });
  res.json({ trips });
});

// Add a new trip
router.post("/", async (req, res) => {
  if (!req.session.user) return res.status(401).json({ success: false });

  const newTrip = new Trip({
    userEmail: req.session.user.email,
    destination: req.body.destination,
    startDate: req.body.startDate,
    endDate: req.body.endDate
  });

  await newTrip.save();
  res.json({ success: true });
});

module.exports = router;
