import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [portfolioRes, watchlistRes, transactionsRes] = await Promise.all([
        axios.get('/api/portfolio'),
        axios.get('/api/portfolio/watchlist'),
        axios.get('/api/transactions/my-transactions?limit=5')
      ]);

      setPortfolio(portfolioRes.data);
      setWatchlist(watchlistRes.data);
      setRecentTransactions(transactionsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  return (
    <div className="container dashboard">
      <h1>Dashboard</h1>
      
      <div className="dashboard-grid">
        <div className="card">
          <h3>Wallet Balance</h3>
          <div className="balance">₹{user?.walletBalance?.toLocaleString()}</div>
        </div>
        
        {portfolio && (
          <>
            <div className="card">
              <h3>Portfolio Value</h3>
              <div className="balance">₹{portfolio.summary.currentValue.toLocaleString()}</div>
            </div>
            
            <div className="card">
              <h3>Total Profit/Loss</h3>
              <div className={`balance ${portfolio.summary.totalProfitLoss >= 0 ? 'positive' : 'negative'}`}>
                ₹{portfolio.summary.totalProfitLoss.toLocaleString()}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="grid-2-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Watchlist */}
        <div className="card">
          <h3>Watchlist</h3>
          {watchlist.length === 0 ? (
            <p>No products in watchlist</p>
          ) : (
            <ul>
              {watchlist.slice(0, 5).map(product => (
                <li key={product._id} style={{ marginBottom: '0.5rem' }}>
                  <strong>{product.name}</strong> - ₹{product.pricePerUnit}
                </li>
              ))}
            </ul>
          )}
          <Link to="/products" className="btn btn-secondary mt-2">View All Products</Link>
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <h3>Recent Transactions</h3>
          {recentTransactions.length === 0 ? (
            <p>No transactions yet</p>
          ) : (
            <ul>
              {recentTransactions.map(transaction => (
                <li key={transaction._id} style={{ marginBottom: '0.5rem' }}>
                  <strong>{transaction.type}</strong> {transaction.product.name} - {transaction.units} units
                </li>
              ))}
            </ul>
          )}
          <Link to="/portfolio" className="btn btn-secondary mt-2">View Portfolio</Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;