import React, { useState } from 'react';
import '../styles/Pages.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [formStatus, setFormStatus] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.email || !formData.message) {
      setFormStatus('Please fill in all required fields.');
      return;
    }

    // Simulate form submission
    setFormStatus('Thank you for your message! We\'ll get back to you soon.');
    setFormData({ name: '', email: '', subject: '', message: '' });
    
    // Reset status after 5 seconds
    setTimeout(() => setFormStatus(''), 5000);
  };

  const contactInfo = [
    {
      icon: '📧',
      title: 'Email',
      details: 'support@aidashboard.com',
      description: 'Send us an email and we\'ll respond within 24 hours'
    },
    {
      icon: '💬',
      title: 'Live Chat',
      details: 'Available 24/7',
      description: 'Use our chatbot for instant assistance'
    },
    {
      icon: '🌍',
      title: 'Global Support',
      details: 'Worldwide Coverage',
      description: 'We provide support to users globally'
    },
    {
      icon: '⚡',
      title: 'Quick Response',
      details: 'Fast Support',
      description: 'Most queries are resolved within hours'
    }
  ];

  const faqs = [
    {
      question: 'How does the AI chatbot work?',
      answer: 'Our chatbot uses Google\'s Gemini AI technology to provide intelligent, context-aware responses to your questions and conversations.'
    },
    {
      question: 'Is the weather data accurate?',
      answer: 'Yes, we use OpenWeatherMap API which provides reliable, real-time weather data for locations worldwide.'
    },
    {
      question: 'Is my data secure?',
      answer: 'Absolutely. We prioritize data security and privacy. Your conversations and searches are stored securely and are not shared with third parties.'
    },
    {
      question: 'Can I export my chat history?',
      answer: 'Yes, you can save and export your chat conversations using the save feature in the chatbot interface.'
    }
  ];

  return (
    <div className="contact-page">
      <div className="page-header">
        <div className="container">
          <h1>Contact Us</h1>
          <p>Get in touch with our team for support, feedback, or general inquiries</p>
        </div>
      </div>

      <div className="contact-content">
        <div className="container">
          {/* Contact Form and Info */}
          <div className="contact-main">
            <div className="contact-form-section">
              <h2>Send us a Message</h2>
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Name *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">Email *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="subject">Subject</label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="message">Message *</label>
                  <textarea
                    id="message"
                    name="message"
                    rows="6"
                    value={formData.message}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-primary">
                  Send Message
                </button>
                {formStatus && (
                  <div className={`form-status ${formStatus.includes('Thank you') ? 'success' : 'error'}`}>
                    {formStatus}
                  </div>
                )}
              </form>
            </div>

            <div className="contact-info-section">
              <h2>Get in Touch</h2>
              <div className="contact-info-grid">
                {contactInfo.map((info, index) => (
                  <div key={index} className="contact-info-card">
                    <div className="contact-icon">{info.icon}</div>
                    <h4>{info.title}</h4>
                    <p className="contact-details">{info.details}</p>
                    <p className="contact-description">{info.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <section className="faq-section">
            <h2>Frequently Asked Questions</h2>
            <div className="faq-grid">
              {faqs.map((faq, index) => (
                <div key={index} className="faq-item">
                  <h4>{faq.question}</h4>
                  <p>{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Actions */}
          <section className="quick-actions">
            <h2>Quick Actions</h2>
            <div className="action-cards">
              <div className="action-card">
                <div className="action-icon">🤖</div>
                <h4>Try Our Chatbot</h4>
                <p>Get instant answers to your questions</p>
                <a href="/chatbot" className="action-link">Start Chat →</a>
              </div>
              <div className="action-card">
                <div className="action-icon">🌤️</div>
                <h4>Check Weather</h4>
                <p>Get weather info for any location</p>
                <a href="/weather" className="action-link">View Weather →</a>
              </div>
              <div className="action-card">
                <div className="action-icon">📚</div>
                <h4>Learn More</h4>
                <p>Discover our services and features</p>
                <a href="/services" className="action-link">Our Services →</a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Contact;