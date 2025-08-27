const express = require('express');
const router = express.Router();
const axios = require('axios');

// Real-time reviews for a place by place_id
router.get('/reviews/:placeId', async (req, res) => {
  const { placeId } = req.params;

  try {
    const response = await axios.get(`https://maps.googleapis.com/maps/api/place/details/json`, {
      params: {
        place_id: placeId,
        fields: 'name,reviews,rating,formatted_address',
        key: process.env.GOOGLE_API_KEY
      }
    });

    const result = response.data.result;
    res.json({
      name: result.name,
      address: result.formatted_address,
      rating: result.rating,
      reviews: result.reviews
    });
  } catch (err) {
    console.error("❌ Error fetching reviews:", err.message);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

module.exports = router;
