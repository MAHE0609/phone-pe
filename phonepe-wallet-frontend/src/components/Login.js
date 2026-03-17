import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { loginUser } from '../services/api';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/Auth.css';

const Login = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    phoneNumber: '',
    pin: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.phoneNumber || !formData.pin) {
      toast.error('Please fill all fields');
      setLoading(false);
      return;
    }

    try {
      const response = await loginUser(formData);
      const user = response.data.data;

      // Store user data in localStorage
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('userUpi', user.upiId);

      toast.success('Login successful!');
      onLoginSuccess(user);

      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Invalid credentials';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <ToastContainer />
      <div className="auth-card">
        <h2>🔐 Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              placeholder="Enter your phone number"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>PIN</label>
            <input
              type="password"
              name="pin"
              placeholder="Enter your PIN"
              value={formData.pin}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="auth-link">
          Don't have an account? <a href="/register">Register here</a>
        </p>

        <div className="demo-credentials">
          <h4>Demo Credentials (after registration):</h4>
          <p>Phone: 9876543210</p>
          <p>PIN: 1234</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
