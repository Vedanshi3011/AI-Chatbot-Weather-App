const mongoose = require('mongoose');

const chatHistorySchema = new mongoose.Schema({
  user: String,
  message: String,
  response: String,
  timestamp: { type: Date, default: Date.now }
});

const weatherHistorySchema = new mongoose.Schema({
  user: String,
  location: String,
  weatherData: mongoose.Schema.Types.Mixed,
  timestamp: { type: Date, default: Date.now }
});

const searchHistorySchema = new mongoose.Schema({
  city: String,
  timestamp: { type: Date, default: Date.now }
});

const ChatHistory = mongoose.model('ChatHistory', chatHistorySchema);
const WeatherHistory = mongoose.model('WeatherHistory', weatherHistorySchema);
const SearchHistory = mongoose.model('SearchHistory', searchHistorySchema);

module.exports = { ChatHistory, WeatherHistory, SearchHistory };