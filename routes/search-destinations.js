const express = require('express');
const fetch = require('node-fetch');
const router = express.Router();

const { AMADEUS_CLIENT_ID, AMADEUS_CLIENT_SECRET } = process.env;

async function getAccessToken() {
  const res = await fetch('https://test.api.amadeus.com/v1/security/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=client_credentials&client_id=${AMADEUS_CLIENT_ID}&client_secret=${AMADEUS_CLIENT_SECRET}`
  });
  const data = await res.json();
  return data.access_token;
}

router.get('/search-destinations', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Query parameter `q` is required.' });

  try {
    const token = await getAccessToken();
    const response = await fetch(
      `https://test.api.amadeus.com/v1/reference-data/locations?keyword=${encodeURIComponent(q)}&subType=CITY`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    res.json({ data: data.data });
  } catch (err) {
    console.error('Destination search error:', err);
    res.status(500).json({ error: 'Failed to fetch destinations' });
  }
});

module.exports = router;
