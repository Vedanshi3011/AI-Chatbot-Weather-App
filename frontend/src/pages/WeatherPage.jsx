import React, { useState } from 'react';
import Weather from '../components/Weather';
import HistoryViewer from '../components/HistoryViewer';
import '../styles/Pages.css';

const WeatherPage = () => {
  const [showHistory, setShowHistory] = useState(false);
  const [refreshHistory, setRefreshHistory] = useState(0);

  const handleWeatherFetched = () => {
    // Trigger history refresh when weather is fetched
    setRefreshHistory(prev => prev + 1);
  };

  return (
    <div className="weather-page">
      <div className="page-header">
        <h1>Weather Dashboard</h1>
        <p>Get real-time weather information for any city worldwide</p>
      </div>

      <div className="weather-container-wrapper">
        <div className="weather-section">
          <Weather onWeatherFetched={handleWeatherFetched} />
        </div>

        <div className="history-toggle-section">
          <button 
            className={`history-toggle-btn ${showHistory ? 'active' : ''}`}
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? '🔼 Hide History' : '🔽 Show History'}
          </button>
        </div>

        {showHistory && (
          <div className="history-section">
            <HistoryViewer 
              refreshTrigger={refreshHistory}
              filterType="weather"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherPage;