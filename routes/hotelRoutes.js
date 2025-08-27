const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');

async function getToken() {
  const res = await fetch('https://test.api.amadeus.com/v1/security/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=client_credentials&client_id=${process.env.AMADEUS_CLIENT_ID}&client_secret=${process.env.AMADEUS_CLIENT_SECRET}`
  });
  const data = await res.json();
  return data.access_token;
}

router.get('/search', async (req, res) => {
  const { cityCode, budget = 500 } = req.query;

  try {
    const token = await getToken();
    const response = await fetch(`https://test.api.amadeus.com/v2/shopping/hotel-offers?cityCode=${cityCode}&adults=1&priceRange=0-${budget}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Hotel search error:", err.message);
    res.status(500).json({ error: "Hotel search failed" });
  }
});

module.exports = router;
