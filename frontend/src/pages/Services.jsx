import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Pages.css';

const Services = () => {
  const services = [
    {
      id: 1,
      title: "AI Chatbot Service",
      description: "Engage with our advanced AI chatbot powered by Google's Gemini AI for intelligent conversations, answers to questions, and creative assistance.",
      features: [
        "Natural language processing",
        "Context-aware responses",
        "Creative writing assistance",
        "Problem-solving support",
        "24/7 availability"
      ],
      icon: "🤖",
      link: "/chatbot"
    },
    {
      id: 2,
      title: "Weather Information Service",
      description: "Get accurate, real-time weather data for any location worldwide with detailed current conditions and forecasts.",
      features: [
        "Global weather coverage",
        "Real-time updates",
        "Temperature and conditions",
        "Weather history tracking",
        "Easy city search"
      ],
      icon: "🌤️",
      link: "/weather"
    },
    {
      id: 3,
      title: "History Management",
      description: "Comprehensive tracking and management of all your interactions, including chat conversations and weather searches.",
      features: [
        "Complete interaction history",
        "Easy data export",
        "Search and filter options",
        "Data persistence",
        "Privacy-focused storage"
      ],
      icon: "📊",
      link: "#"
    },
    {
      id: 4,
      title: "API Integration",
      description: "Seamless integration with multiple APIs to provide you with the best AI and weather services available.",
      features: [
        "Google Gemini AI integration",
        "OpenWeatherMap API",
        "RESTful API architecture",
        "Real-time data processing",
        "Scalable infrastructure"
      ],
      icon: "🔗",
      link: "#"
    }
  ];

  return (
    <div className="services-page">
      <div className="page-header">
        <div className="container">
          <h1>Our Services</h1>
          <p>Discover the powerful features and services we offer to enhance your digital experience</p>
        </div>
      </div>

      <div className="services-content">
        <div className="container">
          <div className="services-grid">
            {services.map(service => (
              <div key={service.id} className="service-card">
                <div className="service-header">
                  <div className="service-icon">{service.icon}</div>
                  <h3>{service.title}</h3>
                </div>
                <p className="service-description">{service.description}</p>
                <ul className="service-features">
                  {service.features.map((feature, index) => (
                    <li key={index}>✓ {feature}</li>
                  ))}
                </ul>
                {service.link !== "#" && (
                  <Link to={service.link} className="service-cta">
                    Try Now →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="services-cta">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Experience Our Services?</h2>
            <p>Start using our AI-powered tools today and discover the difference</p>
            <div className="cta-buttons">
              <Link to="/chatbot" className="btn btn-primary">
                Start with ChatBot
              </Link>
              <Link to="/weather" className="btn btn-secondary">
                Check Weather
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;