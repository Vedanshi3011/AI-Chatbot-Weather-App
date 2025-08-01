import React from 'react';
import '../styles/Pages.css';

const About = () => {
  const teamMembers = [
    {
      name: "AI Assistant",
      role: "Chatbot Developer",
      description: "Powered by Google's Gemini AI technology",
      avatar: "🤖"
    },
    {
      name: "Weather API",
      role: "Data Provider",
      description: "Real-time weather data from OpenWeatherMap",
      avatar: "🌤️"
    },
    {
      name: "Development Team",
      role: "Full-Stack Development",
      description: "MERN Stack specialists focused on user experience",
      avatar: "👨‍💻"
    }
  ];

  const technologies = [
    { name: "React.js", icon: "⚛️", description: "Frontend framework" },
    { name: "Node.js", icon: "💚", description: "Backend runtime" },
    { name: "Express.js", icon: "🚀", description: "Web framework" },
    { name: "MongoDB", icon: "🍃", description: "Database" },
    { name: "Google Gemini AI", icon: "🧠", description: "AI engine" },
    { name: "OpenWeatherMap", icon: "🌍", description: "Weather API" }
  ];

  return (
    <div className="about-page">
      <div className="page-header">
        <div className="container">
          <h1>About AI Dashboard</h1>
          <p>Learn more about our mission, technology, and the team behind this innovative platform</p>
        </div>
      </div>

      <div className="about-content">
        <div className="container">
          {/* Mission Section */}
          <section className="mission-section">
            <div className="mission-content">
              <h2>Our Mission</h2>
              <p>
                We're dedicated to creating intelligent, user-friendly applications that leverage 
                the power of artificial intelligence and real-time data to enhance daily life. 
                Our AI Dashboard combines cutting-edge chatbot technology with essential weather 
                information to provide a comprehensive digital assistant experience.
              </p>
              <p>
                By integrating Google's advanced Gemini AI with reliable weather services, 
                we aim to create a seamless platform where users can get intelligent answers 
                to their questions while staying informed about weather conditions worldwide.
              </p>
            </div>
            <div className="mission-image">
              <div className="mission-card">
                <h3>🎯 Innovation</h3>
                <p>Leveraging latest AI technology</p>
              </div>
              <div className="mission-card">
                <h3>🌟 User Experience</h3>
                <p>Intuitive and accessible design</p>
              </div>
              <div className="mission-card">
                <h3>🔒 Privacy</h3>
                <p>Secure data handling</p>
              </div>
            </div>
          </section>

          {/* Technology Section */}
          <section className="technology-section">
            <h2>Technology Stack</h2>
            <div className="tech-grid">
              {technologies.map((tech, index) => (
                <div key={index} className="tech-card">
                  <div className="tech-icon">{tech.icon}</div>
                  <h4>{tech.name}</h4>
                  <p>{tech.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Team Section */}
          <section className="team-section">
            <h2>Our Team</h2>
            <div className="team-grid">
              {teamMembers.map((member, index) => (
                <div key={index} className="team-card">
                  <div className="team-avatar">{member.avatar}</div>
                  <h4>{member.name}</h4>
                  <p className="team-role">{member.role}</p>
                  <p className="team-description">{member.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Values Section */}
          <section className="values-section">
            <h2>Our Values</h2>
            <div className="values-grid">
              <div className="value-card">
                <div className="value-icon">🚀</div>
                <h4>Innovation</h4>
                <p>We continuously explore new technologies and approaches to deliver cutting-edge solutions.</p>
              </div>
              <div className="value-card">
                <div className="value-icon">🤝</div>
                <h4>Accessibility</h4>
                <p>Our platform is designed to be accessible and user-friendly for everyone.</p>
              </div>
              <div className="value-card">
                <div className="value-icon">🔐</div>
                <h4>Privacy</h4>
                <p>We prioritize user privacy and data security in everything we build.</p>
              </div>
              <div className="value-card">
                <div className="value-icon">⚡</div>
                <h4>Performance</h4>
                <p>We strive for fast, reliable, and efficient user experiences.</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default About;