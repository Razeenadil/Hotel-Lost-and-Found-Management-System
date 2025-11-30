import React, { useState } from 'react';
import './SignInPage.css';
import { useNavigate } from 'react-router';
import { useUser } from './UserInfo';

function SignInPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState('');
  const { setUser } = useUser();

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (username === "" || password === "") {
      setError("Both fields are required!");
      return;
    }

    try {
      const response = await fetch('http://localhost:8081/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, email })
      });
  
      const data = await response.json();

      if (response.ok) {
        // Store authentication data
        localStorage.setItem('auth_token', data.auth_token);
        localStorage.setItem('user_email', data.email);
        localStorage.setItem('user_type', data.type);
        
        // Update user context
        setUser({ 
          email: data.email, 
          type: data.type,
          auth_token: data.auth_token
        });
        
        setError('');
        setMessage('Sign-In Successful! Redirecting...');
        
        // Redirect based on user type
        switch (data.type) {
          case 'admin':
            navigate('/admin');
            break;
          case 'manager':
            navigate('/manager');
            break;
          case 'user':
          default:
            navigate('/LandingPage'); 
            break;
        }
      } else {
        setError(data.message || 'Invalid credentials');
      }
    } catch (err) {
      console.error('Sign-in error:', err);
      setError('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="sign-in-container">
      <div className="sign-in-box">
        <h1>Sign In</h1>
        
        {error && <p className="error-message">{error}</p>}
        {message && <p className="message">{message}</p>}

        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label>Username/Email</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username or email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="sign-in-btn">Sign In</button>
          <button type="button" className="sign-up-btn" onClick={() => navigate("/signUpPage")}>Sign Up</button>
          <button type="button" className="forgot-password-btn" onClick={() => navigate("/forgotPasswordPage")}>Forgot Password</button>
        </form>
      </div>
    </div>
  );
}

export default SignInPage;