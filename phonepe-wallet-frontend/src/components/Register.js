import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { registerUser } from '../services/api';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    upiId: '',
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

    // Client-side validations
    if (!formData.name.trim()) {
      toast.error('Name is required');
      setLoading(false);
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.phoneNumber)) {
      toast.error('Phone number must be exactly 10 digits');
      setLoading(false);
      return;
    }

    if (!/^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(formData.upiId)) {
      toast.error('Invalid UPI ID format (e.g., john@paytm)');
      setLoading(false);
      return;
    }

    if (!/^[0-9]{4,6}$/.test(formData.pin)) {
      toast.error('PIN must be 4-6 digits');
      setLoading(false);
      return;
    }

    try {
      const response = await registerUser(formData);
      toast.success('Registration successful! Redirecting to login...');
      
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <ToastContainer />
      <div className="auth-card">
        <h2>📝 Create Account</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              placeholder="10-digit phone number"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>UPI ID</label>
            <input
              type="text"
              name="upiId"
              placeholder="yourname@paytm"
              value={formData.upiId}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>PIN (4-6 digits)</label>
            <input
              type="password"
              name="pin"
              placeholder="Your PIN"
              value={formData.pin}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <a href="/login">Login here</a>
        </p>
      </div>
    </div>
  );
};

export default Register;
