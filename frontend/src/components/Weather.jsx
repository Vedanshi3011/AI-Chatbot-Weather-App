import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Components.css';

const Weather = ({ onWeatherFetched }) => {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { token } = useAuth();

  const getWeather = async () => {
    if (!city.trim()) {
      setError('Please enter a city name');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const res = await fetch(`http://localhost:3001/api/weather?city=${encodeURIComponent(city)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      const data = await res.json();

      if (res.ok) {
        setWeatherData(data);
        
        // Notify parent component that weather was fetched
        if (onWeatherFetched) {
          onWeatherFetched();
        }
      } else {
        setError(data.error || 'Failed to fetch weather data');
        setWeatherData(null);
      }
    } catch (err) {
      console.error('Error fetching weather:', err);
      setError('Network error. Please try again.');
      setWeatherData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      getWeather();
    }
  };

  const getWeatherIcon = (description) => {
    const desc = description.toLowerCase();
    if (desc.includes('clear')) return '☀️';
    if (desc.includes('cloud')) return '☁️';
    if (desc.includes('rain')) return '🌧️';
    if (desc.includes('snow')) return '❄️';
    if (desc.includes('thunder')) return '⛈️';
    if (desc.includes('mist') || desc.includes('fog')) return '🌫️';
    return '🌤️';
  };

  const getTemperatureColor = (temp) => {
    if (temp < 0) return '#3498db'; // Blue for freezing
    if (temp < 10) return '#5dade2'; // Light blue for cold
    if (temp < 20) return '#58d68d'; // Green for mild
    if (temp < 30) return '#f7dc6f'; // Yellow for warm
    return '#e74c3c'; // Red for hot
  };

  return (
    <div className="weather-container">
      <div className="weather-header">
        <h2>🌤️ Weather Forecast</h2>
        <p>Get real-time weather information for any city</p>
      </div>

      <div className="weather-input-section">
        <div className="weather-input-bar">
          <input
            type="text"
            className="weather-input"
            placeholder="Enter city name (e.g., London, Paris, Tokyo)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <button 
            className="weather-btn" 
            onClick={getWeather}
            disabled={loading || !city.trim()}
          >
            {loading ? '🔄 Loading...' : '🔍 Search'}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      {loading && (
        <div className="weather-loading">
          <div className="loading-spinner"></div>
          <p>Fetching weather data for {city}...</p>
        </div>
      )}

      {weatherData && !loading && (
        <div className="weather-result">
          <div className="weather-location">
            📍 {weatherData.city}, {weatherData.country}
          </div>
          
          <div className="weather-main">
            <div className="weather-icon">
              {getWeatherIcon(weatherData.weather)}
            </div>
            <div className="weather-temperature" 
                 style={{ color: getTemperatureColor(weatherData.temperature) }}>
              {Math.round(weatherData.temperature)}°C
            </div>
          </div>
          
          <div className="weather-description">
            {weatherData.weather}
          </div>

          {weatherData.feels_like && (
            <div className="weather-details">
              <div className="weather-detail">
                <div className="weather-detail-label">Feels like</div>
                <div className="weather-detail-value">
                  {Math.round(weatherData.feels_like)}°C
                </div>
              </div>
              {weatherData.humidity && (
                <div className="weather-detail">
                  <div className="weather-detail-label">Humidity</div>
                  <div className="weather-detail-value">{weatherData.humidity}%</div>
                </div>
              )}
              {weatherData.pressure && (
                <div className="weather-detail">
                  <div className="weather-detail-label">Pressure</div>
                  <div className="weather-detail-value">{weatherData.pressure} hPa</div>
                </div>
              )}
              {weatherData.wind_speed && (
                <div className="weather-detail">
                  <div className="weather-detail-label">Wind Speed</div>
                  <div className="weather-detail-value">{weatherData.wind_speed} m/s</div>
                </div>
              )}
            </div>
          )}
          
          <div className="weather-timestamp">
            🕒 Updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      )}

      {!weatherData && !loading && !error && (
        <div className="weather-placeholder">
          <div className="placeholder-icon">🌍</div>
          <h3>Discover Weather Worldwide</h3>
          <p>Enter any city name to get current weather conditions, temperature, and forecasts.</p>
          <div className="popular-cities">
            <p><strong>Popular cities:</strong></p>
            <div className="city-suggestions">
              {['New York', 'London', 'Tokyo', 'Paris', 'Sydney'].map(cityName => (
                <button
                  key={cityName}
                  className="city-suggestion"
                  onClick={() => setCity(cityName)}
                >
                  {cityName}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Weather;