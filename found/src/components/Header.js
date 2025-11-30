import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const showBackButton = location.pathname !== '/LandingPage' && location.pathname !=='/admin' && location.pathname !== '/manager';

  const handleLogout = () => {
    async function logout() {
      const auth_token = localStorage.getItem('auth_token');
      if (!auth_token) {
        navigate('/');
      }
      await fetch('http://localhost:8081/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ auth_token })
      });
      localStorage.clear()
      navigate('/');
    }
    logout();
  };

  return (
    <header className="header">
      <div className="header-left">
        {showBackButton && (
          <button onClick={() => navigate(-1)} className="header-button">
            <span className="back-arrow">←</span> Back
          </button>
        )}
      </div>
      <div className="header-right">
        <button onClick={handleLogout} className="header-button">
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
