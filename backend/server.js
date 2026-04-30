import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bodyParser from 'body-parser';
import axios from 'axios';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

// NEW Gemini Import
import { GoogleGenerativeAI } from "@google/generative-ai";

// Load ENV FIRST
dotenv.config();

// Debug: Check if Gemini key loads
console.log("Gemini Key Loaded by Backend:", process.env.GEMINI_API_KEY);

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/Chatbot', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch((err) => console.error('❌ MongoDB error:', err));

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model("User", userSchema);

// History Schema
const historySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: String,
  location: String,
  result: String,
  user: String,
  bot: String
}, { timestamps: true });

const History = mongoose.model("History", historySchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key_here";

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token)
    return res.status(401).json({ error: 'Access token required' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err)
      return res.status(403).json({ error: 'Invalid or expired token' });

    req.user = user;
    next();
  });
};

// Gemini API Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/*  
=================================================================
🚀 CHATBOT API — Gemini 1.5 Flash (WORKING)
=================================================================
*/

app.post('/api/chat', authenticateToken, async (req, res) => {
  const { prompt } = req.body;

  if (!prompt)
    return res.status(400).json({ error: "Prompt is required." });

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    await History.create({
      userId: req.user.userId,
      type: "chat",
      user: prompt,
      bot: text
    });

    res.json({ response: text });
  } catch (error) {
    console.error("❌ Gemini API Error:", error);
    res.status(500).json({ error: "Gemini API failed", details: error.message });
  }
});

/*  
=================================================================
🌤 WEATHER API
=================================================================
*/

app.get('/api/weather', authenticateToken, async (req, res) => {
  const city = req.query.city;

  if (!city)
    return res.status(400).json({ error: "City name is required." });

  try {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.WEATHER_API_KEY}&units=metric`
    );

    const data = response.data;

    const result = {
      city: data.name,
      country: data.sys.country,
      temperature: data.main.temp,
      weather: data.weather[0].description
    };

    await History.create({
      userId: req.user.userId,
      type: "weather",
      location: result.city,
      result: `${result.weather}, ${result.temperature}°C`
    });

    res.json(result);
  } catch {
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

/*  
=================================================================
🗂 HISTORY ROUTES
=================================================================
*/

app.get('/api/history', authenticateToken, async (req, res) => {
  try {
    const history = await History.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });

    res.json(history);
  } catch {
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

// Delete One
app.delete('/api/history/:id', authenticateToken, async (req, res) => {
  try {
    await History.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId
    });

    res.json({ message: 'History item deleted' });
  } catch {
    res.status(500).json({ error: "Failed to delete history item" });
  }
});

// Delete All
app.delete('/api/history', authenticateToken, async (req, res) => {
  try {
    await History.deleteMany({ userId: req.user.userId });
    res.json({ message: 'History cleared' });
  } catch {
    res.status(500).json({ error: "Failed to clear history" });
  }
});

// Register Route
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password)
    return res.status(400).json({ error: 'All fields are required' });

  try {
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser)
      return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();

    const token = jwt.sign(
      { userId: newUser._id, username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: newUser._id, username, email }
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login Route
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  try {
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ error: 'Invalid credentials' });

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword)
      return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { userId: user._id, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, username: user.username, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Start Server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
