const express = require('express');
const axios = require('axios');
const router = express.Router();
const qs = require('qs');

const AMADEUS_CLIENT_ID = process.env.AMADEUS_CLIENT_ID;
const AMADEUS_CLIENT_SECRET = process.env.AMADEUS_CLIENT_SECRET;

let accessToken = null;
let tokenExpiry = null;

async function getAccessToken() {
  if (accessToken && tokenExpiry && Date.now() < tokenExpiry) return accessToken;

  const response = await axios.post('https://test.api.amadeus.com/v1/security/oauth2/token', qs.stringify({
    grant_type: 'client_credentials',
    client_id: AMADEUS_CLIENT_ID,
    client_secret: AMADEUS_CLIENT_SECRET,
  }), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });

  accessToken = response.data.access_token;
  tokenExpiry = Date.now() + (response.data.expires_in * 1000);
  return accessToken;
}

router.get('/api/hotels', async (req, res) => {
  const { city, checkin, checkout } = req.query;

  try {
    const token = await getAccessToken();

    // Step 1: Get city code
    const locationResp = await axios.get('https://test.api.amadeus.com/v1/reference-data/locations', {
      headers: { Authorization: `Bearer ${token}` }, // Corrected header
      params: {
        keyword: city,
        subType: 'CITY'
      }
    });

    const cityCode = locationResp.data.data[0]?.iataCode;
    if (!cityCode) return res.status(404).json({ error: 'City not found' });

    // Step 2: Search Hotels
    const hotelResp = await axios.get('https://test.api.amadeus.com/v2/shopping/hotel-offers', {
      headers: { Authorization: `Bearer ${token}` }, // Corrected header
      params: {
        cityCode: cityCode,
        checkInDate: checkin,
        checkOutDate: checkout,
        adults: 1
      }
    });

    const hotels = hotelResp.data.data.map(h => ({
      name: h.hotel.name,
      address: h.hotel.address.lines.join(', '),
      price: h.offers[0]?.price.total || 'N/A'
    }));

    res.json({ hotels });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch hotels" });
  }
});

module.exports = router;
