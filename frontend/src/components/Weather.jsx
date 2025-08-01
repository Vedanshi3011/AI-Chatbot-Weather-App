import React, { useState } from 'react';

const Weather = () => {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);

  const getWeather = async () => {
    if (!city.trim()) {
      alert('Please enter a city name');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3001/api/weather?city=${city}`);
      const data = await res.json();

      if (data.error) {
        alert(data.error);
        setWeatherData(null);
      } else {
        setWeatherData(data);
      }
    } catch (err) {
      console.error('Error fetching weather:', err);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-4 shadow col-md-6 mx-auto">
      <h2 className="text-center mb-3">🌤️ Weather App</h2>

      <div className="input-group mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button className="btn btn-primary" onClick={getWeather}>
          Get Weather
        </button>
      </div>

      {loading && <p className="text-center text-muted">Fetching weather data...</p>}

      {weatherData && (
        <div className="weather-box text-center mt-4">
          <h4>{weatherData.city}, {weatherData.country}</h4>
          <p className="text-capitalize">{weatherData.weather}</p>
          <h3>{weatherData.temperature}°C</h3>
        </div>
      )}
    </div>
  );
};
export default Weather;