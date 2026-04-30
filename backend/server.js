import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bodyParser from 'body-parser';
import axios from 'axios';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from "@google/generative-ai";

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/Chatbot')
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB error:', err));

// --- Schemas ---
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model("User", userSchema);

const historySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: String,
  location: String,
  result: String,
  user: String,
  bot: String
}, { timestamps: true });
const History = mongoose.model("History", historySchema);

// --- Auth Middleware ---
const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key";

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access token required' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};

// --- Gemini API Setup ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/* 🚀 CHATBOT API */
app.post('/api/chat', authenticateToken, async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: "Prompt is required." });

  try {
    // UPDATED: Using the 'latest' alias to avoid 404 versioning errors
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text(); // Function call

    await History.create({
      userId: req.user.userId,
      type: "chat",
      user: prompt,
      bot: text
    });

    res.json({ response: text });
  } catch (error) {
    console.error("❌ Gemini API Error:", error.message);
    res.status(500).json({ error: "Gemini API failed", details: error.message });
  }
});

/* 🌤 WEATHER API */
app.get('/api/weather', authenticateToken, async (req, res) => {
  const city = req.query.city;
  if (!city) return res.status(400).json({ error: "City name is required." });

  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.WEATHER_API_KEY}&units=metric`
    );

    const result = {
      city: response.data.name,
      temperature: response.data.main.temp,
      weather: response.data.weather[0].description
    };

    await History.create({
      userId: req.user.userId,
      type: "weather",
      location: result.city,
      result: `${result.weather}, ${result.temperature}°C`
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

/* 🗂 HISTORY ROUTES */
app.get('/api/history', authenticateToken, async (req, res) => {
  try {
    const history = await History.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(history);
  } catch {
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

app.delete('/api/history/:id', authenticateToken, async (req, res) => {
  try {
    await History.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    res.json({ message: 'History item deleted' });
  } catch {
    res.status(500).json({ error: "Failed to delete history item" });
  }
});

/* 🔑 AUTH ROUTES */
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();

    const token = jwt.sign({ userId: newUser._id, username }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: newUser._id, username } });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, username: user.username } });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});