import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    closeMenu();
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-icon"></span>
          AI Dashboard
        </Link>
        
        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <Link 
            to="/" 
            className={`navbar-link ${isActive('/')}`}
            onClick={closeMenu}
          >
            Home
          </Link>
          
          {isAuthenticated ? (
            <>
              <Link 
                to="/chatbot" 
                className={`navbar-link ${isActive('/chatbot')}`}
                onClick={closeMenu}
              >
                ChatBot
              </Link>
              <Link 
                to="/weather" 
                className={`navbar-link ${isActive('/weather')}`}
                onClick={closeMenu}
              >
                Weather
              </Link>
              <Link 
                to="/history" 
                className={`navbar-link ${isActive('/history')}`}
                onClick={closeMenu}
              >
                History
              </Link>
            </>
          ) : null}
          
          <Link 
            to="/services" 
            className={`navbar-link ${isActive('/services')}`}
            onClick={closeMenu}
          >
            Services
          </Link>
          <Link 
            to="/about" 
            className={`navbar-link ${isActive('/about')}`}
            onClick={closeMenu}
          >
            About
          </Link>
          <Link 
            to="/contact" 
            className={`navbar-link ${isActive('/contact')}`}
            onClick={closeMenu}
          >
            Contact
          </Link>

          {/* Authentication Links */}
          <div className="auth-section">
            {isAuthenticated ? (
              <div className="user-menu">
                <span className="user-greeting">
                  👋 {user?.username}
                </span>
                <button 
                  onClick={handleLogout}
                  className="navbar-link logout-btn"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link 
                to="/login" 
                className={`navbar-link login-btn ${isActive('/login')}`}
                onClick={closeMenu}
              >
                Login
              </Link>
            )}
          </div>
        </div>

        <div className="navbar-toggle" onClick={toggleMenu}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;