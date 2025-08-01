import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Pages.css';

const Home = () => {
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Welcome to AI Dashboard
          </h1>
          <p className="hero-subtitle">
            Your one-stop solution for AI-powered chatbot conversations and real-time weather updates
          </p>
          <div className="hero-buttons">
            <Link to="/chatbot" className="btn btn-primary">
              Try ChatBot
            </Link>
            <Link to="/weather" className="btn btn-secondary">
              Check Weather
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <div className="floating-card">
            <div className="card-icon"></div>
            <h3>AI Assistant</h3>
            <p>Intelligent conversations powered by advanced AI</p>
          </div>
          <div className="floating-card">
            <div className="card-icon">🌤️</div>
            <h3>Weather Info</h3>
            <p>Real-time weather data for any location</p>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Smart Conversations</h3>
              <p>Engage in intelligent conversations with our AI-powered chatbot using Google's Gemini AI technology.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🌍</div>
              <h3>Global Weather</h3>
              <p>Get accurate weather information for any city around the world with detailed forecasts.</p>
            </div>
            <div className="feature-card">
              <div class="feature-icon">📊</div>
              <h3>History Tracking</h3>
              <p>Keep track of all your conversations and weather searches with our comprehensive history feature.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎨</div>
              <h3>Modern Design</h3>
              <p>Enjoy a beautiful, responsive interface with dark mode support and smooth animations.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Get Started?</h2>
            <p>Experience the power of AI and stay updated with weather information</p>
            <Link to="/chatbot" className="btn btn-primary">
              Start Chatting Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;