import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { sendMoney, getWalletBalance } from '../services/api';
import '../styles/SendMoney.css';

const SendMoney = ({ user }) => {
  const [formData, setFormData] = useState({
    senderUpi: user?.upiId || '',
    receiverUpi: '',
    amount: '',
  });
  const [loading, setLoading] = useState(false);
  const [walletBalance, setWalletBalance] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    // Fetch wallet balance on load
    const userUpi = localStorage.getItem('userUpi');
    if (userUpi) {
      getWalletBalance(userUpi).then(res => {
        setWalletBalance(res.data.data?.balance || 0);
      }).catch(() => {
        toast.error('Failed to fetch wallet balance');
      });
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.receiverUpi.trim()) {
      toast.error('Receiver UPI ID is required');
      return false;
    }

    if (!/^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(formData.receiverUpi)) {
      toast.error('Invalid UPI ID format (e.g., john@paytm)');
      return false;
    }

    if (!formData.amount || parseFloat(formData.amount) < 1) {
      toast.error('Amount must be at least ₹1');
      return false;
    }

    if (parseFloat(formData.amount) > walletBalance) {
      toast.error(`Insufficient balance. Available: ₹${walletBalance}`);
      return false;
    }

    if (formData.senderUpi === formData.receiverUpi) {
      toast.error('Cannot send money to yourself');
      return false;
    }

    return true;
  };

  const handleProceed = () => {
    if (validateForm()) {
      setShowConfirm(true);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setShowConfirm(false);

    try {
      const response = await sendMoney({
        senderUpi: formData.senderUpi,
        receiverUpi: formData.receiverUpi,
        amount: parseFloat(formData.amount),
      });

      if (response.data.success) {
        toast.success('Money sent successfully! 🎉');
        
        // Clear form
        setFormData({
          senderUpi: formData.senderUpi,
          receiverUpi: '',
          amount: '',
        });

        // Redirect to history after 2 seconds
        setTimeout(() => {
          navigate('/history');
        }, 2000);
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Transaction failed';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="send-money-container">
      <ToastContainer />
      
      <div className="send-money-card">
        <h2>💸 Send Money</h2>

        {walletBalance !== null && (
          <div className="balance-info">
            <p>Available Balance: <strong>₹{walletBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></p>
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); handleProceed(); }}>
          <div className="form-group">
            <label>Your UPI ID</label>
            <input
              type="text"
              name="senderUpi"
              value={formData.senderUpi}
              readOnly
              className="readonly"
            />
          </div>

          <div className="form-group">
            <label>Receiver's UPI ID</label>
            <input
              type="text"
              name="receiverUpi"
              placeholder="recipient@paytm"
              value={formData.receiverUpi}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Amount (₹)</label>
            <input
              type="number"
              name="amount"
              placeholder="Enter amount"
              value={formData.amount}
              onChange={handleChange}
              min="1"
              step="1"
              required
            />
          </div>

          <button type="submit" className="submit-btn">
            Continue →
          </button>
        </form>
      </div>

      {showConfirm && (
        <div className="modal-overlay">
          <div className="confirmation-modal">
            <h3>Confirm Transaction</h3>
            <div className="confirm-details">
              <p>
                <strong>From:</strong> {formData.senderUpi}
              </p>
              <p>
                <strong>To:</strong> {formData.receiverUpi}
              </p>
              <p>
                <strong>Amount:</strong> ₹{parseFloat(formData.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>

            <div className="confirm-buttons">
              <button
                onClick={() => setShowConfirm(false)}
                className="cancel-btn"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="confirm-btn"
              >
                {loading ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SendMoney;
