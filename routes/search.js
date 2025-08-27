router.get('/places-autocomplete', async (req, res) => {
  const query = req.query.q;
  if (!query) return res.status(400).json({ error: "Missing query" });

  const token = await getAccessToken();

  try {
    const locationRes = await fetch(`https://test.api.amadeus.com/v1/reference-data/locations?keyword=${query}&subType=CITY&max=10`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await locationRes.json();
    const places = data.data.map(loc => ({
      name: loc.name,
      cityCode: loc.iataCode,
      country: loc.address.countryName
    }));

    res.json({ places });
  } catch (err) {
    console.error("Autocomplete failed:", err.message);
    res.status(500).json({ error: 'Failed to get locations' });
  }
});

// ⭐ Real-time reviews using Google Places API
router.get('/place-reviews', async (req, res) => {
  const placeName = req.query.q;
  if (!placeName) return res.status(400).json({ error: "Missing place name" });

  const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

  try {
    const searchRes = await fetch(`https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(placeName)}&inputtype=textquery&fields=place_id&key=${GOOGLE_API_KEY}`);
    const searchData = await searchRes.json();
    const placeId = searchData?.candidates?.[0]?.place_id;

    if (!placeId) return res.json({ reviews: [] });

    const reviewRes = await fetch(`https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=review,rating,user_ratings_total&key=${GOOGLE_API_KEY}`);
    const reviewData = await reviewRes.json();

    res.json({ reviews: reviewData.result.reviews });
  } catch (err) {
    console.error("Review fetch failed:", err.message);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});
