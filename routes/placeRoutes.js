const express = require('express');
const router = express.Router();
const axios = require('axios');

// Real-time places/attractions
router.get('/explore', async (req, res) => {
  const { query } = req.query; // like "things to do in Paris"

  try {
    const response = await axios.get(`https://maps.googleapis.com/maps/api/place/textsearch/json`, {
      params: {
        query,
        key: process.env.GOOGLE_API_KEY
      }
    });

    const places = response.data.results.map(place => ({
      name: place.name,
      address: place.formatted_address,
      rating: place.rating,
      user_ratings_total: place.user_ratings_total,
      location: place.geometry.location,
      place_id: place.place_id
    }));

    res.json(places);
  } catch (err) {
    console.error("❌ Error fetching places:", err.message);
    res.status(500).json({ error: "Failed to fetch places" });
  }
});

module.exports = router;
