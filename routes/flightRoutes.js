const express = require('express');
const fetch = require('node-fetch');
const router = express.Router();

const AMADEUS_API_KEY = process.env.AMADEUS_API_KEY;
const AMADEUS_API_SECRET = process.env.AMADEUS_API_SECRET;

router.get('/flights', async (req, res) => {
  const { origin, destination, departureDate, returnDate } = req.query;

  if (!origin || !destination || !departureDate) {
    return res.status(400).json({ error: "Missing required parameters." });
  }

  try {
    // Get access token first
    const tokenResponse = await fetch('https://test.api.amadeus.com/v1/security/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: AMADEUS_API_KEY,
        client_secret: AMADEUS_API_SECRET
      })
    });
    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Use the token to fetch flights
    const flightResponse = await fetch(`https://test.api.amadeus.com/v2/shopping/flight-offers?originLocationCode=${origin}&destinationLocationCode=${destination}&departureDate=${departureDate}&returnDate=${returnDate}&adults=1`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    const flightData = await flightResponse.json();

    res.json(flightData);
  } catch (error) {
    console.error('Error fetching flight data:', error);
    res.status(500).json({ error: 'Failed to fetch flight data.' });
  }
});

module.exports = router;
