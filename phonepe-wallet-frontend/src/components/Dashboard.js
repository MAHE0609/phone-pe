import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { getWalletBalance, addMoney } from '../services/api';
import '../styles/Dashboard.css';

const Dashboard = ({ user }) => {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addMoneyAmount, setAddMoneyAmount] = useState('');
  const [isAddingMoney, setIsAddingMoney] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    fetchWalletBalance();
  }, [user, navigate]);

  const fetchWalletBalance = async () => {
    try {
      setLoading(true);
      const userUpi = localStorage.getItem('userUpi');
      if (!userUpi) {
        navigate('/login');
        return;
      }

      const response = await getWalletBalance(userUpi);
      setWallet(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch wallet balance');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMoney = async () => {
    if (!addMoneyAmount || parseFloat(addMoneyAmount) < 1) {
      toast.error('Enter amount of at least ₹1');
      return;
    }

    setIsAddingMoney(true);
    try {
      const userUpi = localStorage.getItem('userUpi');
      const response = await addMoney({
        upiId: userUpi,
        amount: parseFloat(addMoneyAmount),
      });

      setWallet(response.data.data);
      setAddMoneyAmount('');
      toast.success(`₹${addMoneyAmount} added to wallet!`);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to add money';
      toast.error(errorMsg);
    } finally {
      setIsAddingMoney(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading wallet...</div>;
  }

  if (!wallet) {
    return <div className="error">Failed to load wallet</div>;
  }

  return (
    <div className="dashboard-container">
      <ToastContainer />
      
      <div className="welcome-card">
        <h1>Welcome, {user?.name}! 👋</h1>
        <p className="upi-id">UPI ID: {user?.upiId}</p>
      </div>

      <div className="wallet-card">
        <div className="wallet-header">
          <h2>💳 Wallet Balance</h2>
          <button onClick={fetchWalletBalance} className="refresh-btn">
            🔄 Refresh
          </button>
        </div>
        
        <div className="balance-display">
          <p className="label">Available Balance</p>
          <p className="amount">₹{wallet.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
        </div>

        <div className="add-money-section">
          <h3>Add Money to Wallet</h3>
          <div className="input-group">
            <input
              type="number"
              placeholder="Enter amount"
              value={addMoneyAmount}
              onChange={(e) => setAddMoneyAmount(e.target.value)}
              min="1"
              step="10"
            />
            <button
              onClick={handleAddMoney}
              disabled={isAddingMoney}
              className="add-btn"
            >
              {isAddingMoney ? 'Adding...' : '➕ Add Money'}
            </button>
          </div>
          <small>Minimum: ₹1 | Maximum: ₹1,00,000</small>
        </div>
      </div>

      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <a href="/send-money" className="action-card">
            <span>💸</span>
            <p>Send Money</p>
          </a>
          <a href="/history" className="action-card">
            <span>📜</span>
            <p>View History</p>
          </a>
          <a href="#" onClick={(e) => { e.preventDefault(); fetchWalletBalance(); }} className="action-card">
            <span>🔄</span>
            <p>Refresh Balance</p>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
