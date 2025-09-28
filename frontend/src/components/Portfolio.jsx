import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import axios from 'axios';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Portfolio = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  const fetchPortfolioData = async () => {
    try {
      const [portfolioRes, watchlistRes, transactionsRes] = await Promise.all([
        axios.get('/api/portfolio'),
        axios.get('/api/portfolio/watchlist'),
        axios.get('/api/transactions/my-transactions')
      ]);

      setPortfolio(portfolioRes.data);
      setWatchlist(watchlistRes.data);
      setTransactions(transactionsRes.data);
    } catch (error) {
      console.error('Error fetching portfolio data:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWatchlist = async (productId) => {
    try {
      await axios.delete(`/api/portfolio/watchlist/${productId}`);
      setWatchlist(watchlist.filter(product => product._id !== productId));
    } catch (error) {
      console.error('Error removing from watchlist:', error);
    }
  };

  if (loading) {
    return <div className="container text-center">Loading portfolio...</div>;
  }

  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Portfolio Value',
        data: [100000, 105000, 110000, 115000, 120000, portfolio?.summary.currentValue || 125000],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
      },
    ],
  };

  return (
    <div className="container">
      <h1>My Portfolio</h1>

      {portfolio && (
        <>
          <div className="portfolio-summary">
            <div className="card summary-card">
              <h4>Total Invested</h4>
              <div className="summary-value">
                ₹{portfolio.summary.totalInvested.toLocaleString()}
              </div>
            </div>
            
            <div className="card summary-card">
              <h4>Current Value</h4>
              <div className="summary-value">
                ₹{portfolio.summary.currentValue.toLocaleString()}
              </div>
            </div>
            
            <div className="card summary-card">
              <h4>Profit/Loss</h4>
              <div className={`summary-value ${portfolio.summary.totalProfitLoss >= 0 ? 'positive' : 'negative'}`}>
                ₹{portfolio.summary.totalProfitLoss.toLocaleString()}
              </div>
            </div>
            
            <div className="card summary-card">
              <h4>Return %</h4>
              <div className={`summary-value ${portfolio.summary.totalProfitLoss >= 0 ? 'positive' : 'negative'}`}>
                {((portfolio.summary.totalProfitLoss / portfolio.summary.totalInvested) * 100).toFixed(2)}%
              </div>
            </div>
          </div>

          <div className="card mb-2">
            <h3>Portfolio Growth</h3>
            <Line data={chartData} />
          </div>

          <div className="card mb-2">
            <h3>My Holdings</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Units</th>
                  <th>Avg. Price</th>
                  <th>Invested</th>
                  <th>Current Value</th>
                  <th>P&L</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.holdings.map(holding => (
                  <tr key={holding.product._id}>
                    <td>{holding.product.name}</td>
                    <td>{holding.units.toFixed(2)}</td>
                    <td>₹{holding.avgPrice.toFixed(2)}</td>
                    <td>₹{holding.invested.toFixed(2)}</td>
                    <td>₹{holding.currentValue.toFixed(2)}</td>
                    <td className={holding.profitLoss >= 0 ? 'positive' : 'negative'}>
                      ₹{holding.profitLoss.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="card">
        <h3>Watchlist</h3>
        {watchlist.length === 0 ? (
          <p>No products in watchlist</p>
        ) : (
          <div className="products-grid">
            {watchlist.map(product => (
              <div key={product._id} className="product-card">
                <div className="product-name">{product.name}</div>
                <div className="product-price">₹{product.pricePerUnit}</div>
                <button
                  onClick={() => removeFromWatchlist(product._id)}
                  className="btn btn-secondary"
                >
                  Remove from Watchlist
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card mt-2">
        <h3>Transaction History</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Product</th>
              <th>Type</th>
              <th>Units</th>
              <th>Price/Unit</th>
              <th>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(transaction => (
              <tr key={transaction._id}>
                <td>{new Date(transaction.createdAt).toLocaleDateString()}</td>
                <td>{transaction.product.name}</td>
                <td>{transaction.type}</td>
                <td>{transaction.units}</td>
                <td>₹{transaction.pricePerUnit}</td>
                <td>₹{transaction.totalAmount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Portfolio;