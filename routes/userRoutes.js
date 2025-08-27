const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Trip = require("../models/Trip");
const auth = require("../middleware/auth");

router.post("/login", async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({ token });
});

router.get("/profile", auth, async (req, res) => {
  const user = await User.findById(req.user.id);
  const trips = await Trip.find({ user: user._id });

  const upcomingTrips = trips.filter(trip => new Date(trip.startDate) > new Date());
  const mostVisited = trips.reduce((acc, trip) => {
    acc[trip.destination] = (acc[trip.destination] || 0) + 1;
    return acc;
  }, {});
  const favorite = trips.flatMap(t => t.activities || [])
    .reduce((acc, act) => {
      acc[act] = (acc[act] || 0) + 1;
      return acc;
    }, {});

  const mostVisitedDestination = Object.entries(mostVisited).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  const favoriteActivity = Object.entries(favorite).sort((a, b) => b[1] - a[1])[0]?.[0] || "";

  res.json({
    name: user.name,
    email: user.email,
    totalTrips: trips.length,
    upcomingTrips,
    mostVisitedDestination,
    favoriteActivity
  });
});

module.exports = router;
