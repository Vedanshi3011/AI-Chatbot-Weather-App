import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bodyParser from 'body-parser';
import axios from 'axios';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

// ✅ MongoDB Connection
mongoose.connect('mongodb://localhost:27017/Chatbot', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch((err) => console.error('❌ MongoDB error:', err));

// ✅ User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model("User", userSchema);

// ✅ Updated History Schema with User Reference
const historySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: String,      // "chat" or "weather"
  location: String,  // Only for weather
  result: String,    // Weather summary
  user: String,      // Chat prompt
  bot: String        // Chatbot response
}, { timestamps: true });

const History = mongoose.model("History", historySchema);

// ✅ JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";

// ✅ Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// ✅ API Keys
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "your_gemini_api_key";
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const WEATHER_API_KEY = process.env.WEATHER_API_KEY || "your_weather_api_key";

// ✅ AUTH ROUTES

// Register Route
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });

    await newUser.save();

    // Generate JWT token
    const token = jwt.sign({ userId: newUser._id, username }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: newUser._id, username, email }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login Route
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign({ userId: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, username: user.username, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ✅ PROTECTED ROUTES

// GET: Fetch User's History
app.get('/api/history', authenticateToken, async (req, res) => {
  try {
    const { search, type } = req.query;
    let query = { userId: req.user.userId };

    // Add type filter if specified
    if (type && type !== 'all') {
      query.type = type;
    }

    // Add search functionality
    if (search) {
      query.$or = [
        { user: { $regex: search, $options: 'i' } },
        { bot: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { result: { $regex: search, $options: 'i' } }
      ];
    }

    const history = await History.find(query).sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    console.error("❌ Error fetching history:", err);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

// DELETE: Delete specific history item
app.delete('/api/history/:id', authenticateToken, async (req, res) => {
  try {
    const historyItem = await History.findOne({ 
      _id: req.params.id, 
      userId: req.user.userId 
    });

    if (!historyItem) {
      return res.status(404).json({ error: 'History item not found' });
    }

    await History.findByIdAndDelete(req.params.id);
    res.json({ message: 'History item deleted successfully' });
  } catch (err) {
    console.error("❌ Error deleting history item:", err);
    res.status(500).json({ error: "Failed to delete history item" });
  }
});

// DELETE: Clear all history
app.delete('/api/history', authenticateToken, async (req, res) => {
  try {
    const { type } = req.query;
    let deleteQuery = { userId: req.user.userId };

    if (type && type !== 'all') {
      deleteQuery.type = type;
    }

    await History.deleteMany(deleteQuery);
    res.json({ message: 'History cleared successfully' });
  } catch (err) {
    console.error("❌ Error clearing history:", err);
    res.status(500).json({ error: "Failed to clear history" });
  }
});

// POST: Chatbot Route (Protected)
app.post('/api/chat', authenticateToken, async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();

    console.log("✅ Gemini Response:", text);

    // Save to MongoDB with user ID
    await History.create({
      userId: req.user.userId,
      type: "chat",
      user: prompt,
      bot: text
    });

    res.json({ response: text });
  } catch (error) {
    console.error("❌ Gemini API Error:", error.message);
    res.status(500).json({ error: "Gemini AI failed to respond." });
  }
});

// GET: Weather Route (Protected)
app.get('/api/weather', authenticateToken, async (req, res) => {
  const city = req.query.city;

  if (!city) {
    return res.status(400).json({ error: "City name is required." });
  }

  console.log("✅ Weather request for:", city);

  try {
    const weatherResponse = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_API_KEY}&units=metric`
    );

    const data = weatherResponse.data;

    const result = {
      city: data.name,
      country: data.sys.country,
      temperature: data.main.temp,
      weather: data.weather[0].description,
    };

    console.log("✅ Weather Data:", result);

    // Save to MongoDB with user ID
    await History.create({
      userId: req.user.userId,
      type: "weather",
      location: result.city,
      result: `${result.weather}, ${result.temperature}°C`
    });

    res.json(result);
  } catch (error) {
    console.error("❌ Weather API Error:", error.message);

    if (error.response) {
      console.error("Status Code:", error.response.status);
      console.error("Data:", error.response.data);
    }

    res.status(500).json({ error: "Failed to fetch weather data." });
  }
});

// ✅ Start Server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});