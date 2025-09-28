import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);
  const [units, setUnits] = useState({});
  const { user } = useAuth();

  useEffect(() => {
    fetchProducts();
    fetchWatchlist();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWatchlist = async () => {
    try {
      const response = await axios.get('/api/portfolio/watchlist');
      setWatchlist(response.data.map(p => p._id));
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    }
  };

  const handleBuy = async (productId) => {
    if (!units[productId] || units[productId] <= 0) {
      alert('Please enter valid number of units');
      return;
    }

    setBuying(productId);
    try {
      await axios.post('/api/transactions/buy', {
        productId,
        units: parseFloat(units[productId])
      });

      alert('Purchase successful!');
      setUnits({ ...units, [productId]: '' });
      // Refresh user data and products
      window.location.reload();
    } catch (error) {
      alert(error.response?.data?.message || 'Purchase failed');
    } finally {
      setBuying(null);
    }
  };

  const toggleWatchlist = async (productId) => {
    try {
      if (watchlist.includes(productId)) {
        await axios.delete(`/api/portfolio/watchlist/${productId}`);
        setWatchlist(watchlist.filter(id => id !== productId));
      } else {
        await axios.post(`/api/portfolio/watchlist/${productId}`);
        setWatchlist([...watchlist, productId]);
      }
    } catch (error) {
      console.error('Error updating watchlist:', error);
    }
  };

  if (loading) {
    return <div className="container text-center">Loading products...</div>;
  }

  return (
    <div className="container">
      <h1>Investment Products</h1>
      <div className="products-grid">
        {products.map(product => (
          <div key={product._id} className="product-card">
            <div className="product-header">
              <div>
                <div className="product-name">{product.name}</div>
                <span className="product-category">{product.category}</span>
              </div>
              <button
                onClick={() => toggleWatchlist(product._id)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: watchlist.includes(product._id) ? '#ff6b6b' : '#ccc'
                }}
              >
                {watchlist.includes(product._id) ? '♥' : '♡'}
              </button>
            </div>
            
            <div className="product-price">₹{product.pricePerUnit}</div>
            {product.peRatio && <div>P/E Ratio: {product.peRatio}</div>}
            {product.description && <p>{product.description}</p>}
            
            <div className="buy-form">
              <input
                type="number"
                placeholder="Units"
                value={units[product._id] || ''}
                onChange={(e) => setUnits({
                  ...units,
                  [product._id]: e.target.value
                })}
                min="0.01"
                step="0.01"
              />
              <button
                onClick={() => handleBuy(product._id)}
                disabled={buying === product._id}
                className="btn"
                style={{ padding: '0.5rem 1rem' }}
              >
                {buying === product._id ? 'Buying...' : 'Buy'}
              </button>
            </div>
            
            <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
              Available: ₹{user?.walletBalance?.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Products;