import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { getTransactionHistory } from '../services/api';
import '../styles/TransactionHistory.css';

const TransactionHistory = ({ user }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetchTransactionHistory();
  }, [user, navigate]);

  const fetchTransactionHistory = async () => {
    try {
      setLoading(true);
      const userUpi = localStorage.getItem('userUpi');
      if (!userUpi) {
        navigate('/login');
        return;
      }

      const response = await getTransactionHistory(userUpi);
      setTransactions(response.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch transaction history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isUserSender = (transaction) => {
    return transaction.senderUpi === localStorage.getItem('userUpi');
  };

  if (loading) {
    return <div className="loading">Loading transactions...</div>;
  }

  return (
    <div className="history-container">
      <ToastContainer />

      <div className="history-header">
        <h2>📜 Transaction History</h2>
        <button onClick={fetchTransactionHistory} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="no-transactions">
          <p>No transactions yet. Start by <a href="/send-money">sending money</a>!</p>
        </div>
      ) : (
        <div className="transactions-list">
          {transactions.map((transaction, index) => (
            <div key={index} className="transaction-item">
              <div className="transaction-icon">
                {isUserSender(transaction) ? '📤' : '📥'}
              </div>

              <div className="transaction-details">
                <p className="transaction-type">
                  {isUserSender(transaction) ? (
                    <>Sent to <strong>{transaction.receiverUpi}</strong></>
                  ) : (
                    <>Received from <strong>{transaction.senderUpi}</strong></>
                  )}
                </p>
                <p className="transaction-date">
                  {formatDate(transaction.date)}
                </p>
              </div>

              <div className="transaction-amount">
                <p className={`amount ${isUserSender(transaction) ? 'debit' : 'credit'}`}>
                  {isUserSender(transaction) ? '-' : '+'}₹{transaction.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
                <span className={`status ${transaction.status.toLowerCase()}`}>
                  {transaction.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
