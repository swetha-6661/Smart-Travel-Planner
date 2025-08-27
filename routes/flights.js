router.get('/flights', async (req, res) => {
  const { origin, destination, departureDate } = req.query;
  const token = await getAccessToken();

  try {
    const resFlight = await fetch(`https://test.api.amadeus.com/v2/shopping/flight-offers?originLocationCode=${origin}&destinationLocationCode=${destination}&departureDate=${departureDate}&adults=1&nonStop=true&max=5`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await resFlight.json();
    const flights = data.data.map(flight => ({
      airline: flight.validatingAirlineCodes[0],
      price: flight.price.total,
      currency: flight.price.currency,
      itinerary: flight.itineraries
    }));

    res.json({ flights });
  } catch (err) {
    console.error("Flight fetch failed:", err.message);
    res.status(500).json({ error: "Failed to fetch flights" });
  }
});
