const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  bookingType: String,
  details: String,
  date: String
});

module.exports = mongoose.model('Booking', bookingSchema);
