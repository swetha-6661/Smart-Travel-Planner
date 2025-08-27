const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const session = require("express-session");
require("dotenv").config();
const mongoose = require("mongoose");

const tripRoutes = require("./routes/tripRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const app = express();
const PORT = 3000;

// ✅ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
  })
  .catch(err => {
    console.error("❌ MongoDB connection error:", err);
  });

// ✅ Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(session({
  secret: 'travel-secret',
  resave: false,
  saveUninitialized: true
}));

// ====== In-memory users (you can replace this later with MongoDB) ======
let users = [{ email: "test@example.com", password: "password123" }];

// ====== Auth Routes ======
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  req.session.user = user;
  res.json({ success: true, email: user.email });
});

app.post("/api/signup", (req, res) => {
  const { email, password } = req.body;
  const exists = users.find(u => u.email === email);

  if (exists) {
    return res.status(400).json({ success: false, message: "Email already exists" });
  }

  users.push({ email, password });
  res.json({ success: true });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

app.get("/api/user", (req, res) => {
  if (req.session.user) {
    res.json({ loggedIn: true, email: req.session.user.email });
  } else {
    res.json({ loggedIn: false });
  }
});

// ====== Profile Route ======
app.get("/api/profile", (req, res) => {
  if (!req.session.user) return res.status(401).json({ success: false });
  res.json({ email: req.session.user.email });
});

const axios = require("axios");

app.get("/api/search-destinations", async (req, res) => {
  const search = req.query.q;
  if (!search) return res.json({ data: [] });

  try {
    const response = await axios.get("https://wft-geo-db.p.rapidapi.com/v1/geo/cities", {
      params: {
        namePrefix: search,
        limit: 10
      },
      headers: {
        "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
        "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com"
      }
    });

    const cities = response.data.data.map(city => ({
      name: city.city,
      country: city.country,
      region: city.region
    }));

    res.json({ data: cities });
  } catch (err) {
    console.error("❌ Error fetching destinations:", err.message);
    res.status(500).json({ error: "Failed to fetch destinations" });
  }
});

// ✅ MongoDB-powered API Routes
app.use("/api/trips", tripRoutes);
app.use("/api/bookings", bookingRoutes);

// ====== Static Pages ======
app.get("/", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login-page");
  }
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/login-page", (req, res) => res.sendFile(path.join(__dirname, "public", "login-page.html")));
app.get("/signup-page", (req, res) => res.sendFile(path.join(__dirname, "public", "signup-page.html")));
app.get("/Itinerary", (req, res) => res.sendFile(path.join(__dirname, "public", "Itinerary.html")));
app.get("/Budget", (req, res) => res.sendFile(path.join(__dirname, "public", "Budget.html")));
app.get("/Live-Updates", (req, res) => res.sendFile(path.join(__dirname, "public", "Live-Updates.html")));
app.get("/profile", (req, res) => res.sendFile(path.join(__dirname, "public", "profile.html")));
app.get("/trips", (req, res) => res.sendFile(path.join(__dirname, "public", "trips.html")));
app.get("/bookings", (req, res) => res.sendFile(path.join(__dirname, "public", "bookings.html")));
app.get("/explore", (req, res) => res.sendFile(path.join(__dirname, "public", "explore.html")));

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);

});
