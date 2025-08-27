const express = require("express");
const Booking = require("../models/Booking");

const router = express.Router();

// Get all bookings for the logged-in user
router.get("/", async (req, res) => {
  if (!req.session.user) return res.status(401).json({ success: false });
  const bookings = await Booking.find({ userEmail: req.session.user.email });
  res.json({ bookings });
});

// Add a new booking
router.post("/", async (req, res) => {
  if (!req.session.user) return res.status(401).json({ success: false });

  const newBooking = new Booking({
    userEmail: req.session.user.email,
    bookingType: req.body.bookingType,
    details: req.body.details,
    date: req.body.date
  });

  await newBooking.save();
  res.json({ success: true });
});

module.exports = router;
