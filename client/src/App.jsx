import React, { useState, useEffect } from "react";
import io from "socket.io-client";
import "./App.css";
import StockChart from "./components/StockChart";
import StockModal from "./components/StockModal";

// Connect to backend
const socket = io.connect("https://eskrow.onrender.com");

const DEFAULT_STOCKS = [
  'GOOG', 'TSLA', 'AMZN', 'META', 'NVDA',
  'AAPL', 'MSFT', 'NFLX', 'DIS', 'JPM',
  'UBER', 'ABNB', 'INTC', 'AMD', 'KO'
];

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [subscriptions, setSubscriptions] = useState([]);
  const [stockData, setStockData] = useState({});
  const [prevStockData, setPrevStockData] = useState({});
  const [stockHistory, setStockHistory] = useState({});

  // New State
  const [availableStocks, setAvailableStocks] = useState(DEFAULT_STOCKS);
  const [marketDetails, setMarketDetails] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStock, setSelectedStock] = useState(null); // For Modal

  // Trading State (In-Memory for now)
  const [balance, setBalance] = useState(20000); // ₹20,000 Initial Balance
  const [holdings, setHoldings] = useState({}); // { 'GOOG': 5 }

  // Trading Actions
  const buyStock = (ticker, quantity, price) => {
    const cost = quantity * price;
    if (balance >= cost) {
      setBalance(prev => prev - cost);
      setHoldings(prev => ({
        ...prev,
        [ticker]: (prev[ticker] || 0) + quantity
      }));
      return true; // Success
    }
    return false; // Insufficient Funds
  };

  const sellStock = (ticker, quantity, price) => {
    const currentQty = holdings[ticker] || 0;
    if (currentQty >= quantity) {
      const revenue = quantity * price;
      setBalance(prev => prev + revenue);
      setHoldings(prev => ({
        ...prev,
        [ticker]: currentQty - quantity
      }));
      return true; // Success
    }
    return false; // Insufficient Holdings
  };

  // 1. Setup Socket Listeners
  useEffect(() => {
    console.log("Setting up socket listeners...");

    socket.emit('request-market-data');

    socket.on("connect", () => {
      console.log("Connected to server with ID:", socket.id);
      socket.emit('request-market-data');
    });

    socket.on("market-data", (data) => {
      setAvailableStocks(data.stocks);
      setMarketDetails(data.details);
    });

    socket.on("price-update", (data) => {
      setStockData((prev) => {
        setPrevStockData(prev);
        return { ...prev, [data.ticker]: data.price };
      });

      // Update history with OHLC Aggregation (5-second candles)
      setStockHistory((prev) => {
        const currentHistory = prev[data.ticker] || [];
        const lastCandle = currentHistory[currentHistory.length - 1];
        const currentTime = Date.now();
        const CANDLE_DURATION = 5000;

        let newHistory = [...currentHistory];

        if (lastCandle && (currentTime - lastCandle.x < CANDLE_DURATION)) {
          const [open, high, low, close] = lastCandle.y;
          const newHigh = Math.max(high, data.price);
          const newLow = Math.min(low, data.price);
          const newClose = data.price;

          newHistory[newHistory.length - 1] = {
            x: lastCandle.x,
            y: [open, newHigh, newLow, newClose]
          };
        } else {
          newHistory.push({
            x: currentTime,
            y: [data.price, data.price, data.price, data.price]
          });
          if (newHistory.length > 30) newHistory.shift();
        }

        return { ...prev, [data.ticker]: newHistory };
      });
    });

    return () => {
      socket.off("connect");
      socket.off("price-update");
      socket.off("market-data");
    };
  }, []);

  // 2. Login Handler
  const handleLogin = (e) => {
    e.preventDefault();
    if (email) {
      socket.emit("login", email);
      setIsLoggedIn(true);
      const stocksToSubscribe = availableStocks.length > 0 ? availableStocks.slice(0, 5) : ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];
      stocksToSubscribe.forEach(ticker => socket.emit("subscribe", ticker));
      setSubscriptions(stocksToSubscribe);
    }
  };

  // 3. Subscribe Handler
  const toggleSubscription = (ticker) => {
    if (subscriptions.includes(ticker)) {
      socket.emit("unsubscribe", ticker);
      setSubscriptions(subscriptions.filter((s) => s !== ticker));

      setStockData(prev => {
        const newData = { ...prev };
        delete newData[ticker];
        return newData;
      });
      setStockHistory(prev => {
        const newData = { ...prev };
        delete newData[ticker];
        return newData;
      });

    } else {
      socket.emit("subscribe", ticker);
      setSubscriptions([...subscriptions, ticker]);
    }
  };

  const getPriceDirection = (ticker) => {
    const current = stockData[ticker];
    const prev = prevStockData[ticker];
    if (!prev || !current) return 'neutral';
    return current > prev ? 'up' : current < prev ? 'down' : 'neutral';
  };

  const handleCloseModal = () => setSelectedStock(null);

  const filteredStocks = availableStocks.filter(ticker =>
    ticker.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (marketDetails[ticker] && marketDetails[ticker].name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Auth State
  const [isLoginMode, setIsLoginMode] = useState(true);
  // Email, password, name already declared at top of component

  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h2>vertex</h2>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
            {isLoginMode ? 'Real-time Institutional Dashboard' : 'Create your Institutional Account'}
          </p>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>

            {!isLoginMode && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <input
              type="text"
              placeholder={isLoginMode ? "Access ID / Email" : "Email Address"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit">
              {isLoginMode ? 'Initialize Dashboard' : 'Create Account'}
            </button>
          </form>

          <div style={{ textAlign: 'center', fontSize: '0.9rem', color: '#94a3b8' }}>
            {isLoginMode ? "Don't have an account? " : "Already have an account? "}
            <span
              onClick={() => setIsLoginMode(!isLoginMode)}
              style={{ color: 'var(--primary-color)', cursor: 'pointer', fontWeight: 'bold' }}
            >
              {isLoginMode ? 'Sign Up' : 'Login'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <span style={{ fontSize: '1.5rem' }}>◈</span> vertex
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          <div className="search-box">
            <input
              type="text"
              placeholder="Search markets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.7rem',
                background: '#1e293b',
                border: '1px solid #334155',
                color: 'white',
                borderRadius: '0.5rem',
                fontSize: '0.9rem'
              }}
            />
          </div>

          <div style={{ padding: '1rem', background: 'linear-gradient(45deg, #4f46e5, #7c3aed)', borderRadius: '0.5rem', marginTop: '0.5rem' }}>
            <div style={{ fontSize: '0.7rem', color: '#e0e7ff', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Available Balance</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>₹ {balance.toLocaleString()}</div>
          </div>

          <h4 className="section-title">Market Overview</h4>
          <div className="stock-list">
            {filteredStocks.map((ticker) => (
              <div
                key={ticker}
                className={`stock-item ${subscriptions.includes(ticker) ? "active" : ""}`}
                onClick={() => toggleSubscription(ticker)}
              >
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="ticker">{ticker}</span>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    {marketDetails[ticker] ? marketDetails[ticker].name : 'Unknown'}
                  </span>
                </div>
                <span style={{ fontSize: '0.8rem', color: subscriptions.includes(ticker) ? 'var(--primary-color)' : 'var(--text-secondary)' }}>
                  {subscriptions.includes(ticker) ? "Watching" : "+ Watch"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <main className="dashboard">
        <header className="header">
          <div>Dashboard</div>
          <div className="user-info">
            <span>● Live Connection</span>
            <span>{email}</span>
          </div>
        </header>

        <div className="main-content">
          <div className="dashboard-grid">
            {subscriptions.length === 0 ? (
              <div className="empty-state">
                <p>Select assets from the market sidebar to begin monitoring.</p>
              </div>
            ) : (
              subscriptions.map((ticker) => {
                const direction = getPriceDirection(ticker);
                const animationClass = direction === 'up' ? 'flash-up' : direction === 'down' ? 'flash-down' : '';
                const priceColor = direction === 'up' ? 'var(--success-color)' : direction === 'down' ? 'var(--danger-color)' : 'var(--text-primary)';
                const chartColor = direction === 'up' ? '#10b981' : direction === 'down' ? '#ef4444' : '#6366f1';
                const details = marketDetails[ticker] || {};

                return (
                  <div
                    key={ticker}
                    className={`stock-card ${animationClass}`}
                    onClick={() => setSelectedStock(ticker)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="card-header">
                      <div>
                        <span className="ticker" style={{ fontSize: '1.2rem' }}>{ticker}</span>
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{details.name}</div>
                      </div>
                      <span className={`price-change ${direction === 'up' ? 'price-up' : 'price-down'}`}>
                        {direction === 'up' ? '▲' : direction === 'down' ? '▼' : ''}
                      </span>
                    </div>

                    <div className="current-price" style={{ color: priceColor }}>
                      <span className="currency">$</span>
                      {stockData[ticker] ? stockData[ticker].toFixed(2) : "---"}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '1rem', background: '#334155', padding: '0.5rem', borderRadius: '0.5rem' }}>
                      <div>
                        <span style={{ color: '#94a3b8', display: 'block', fontSize: '0.7rem' }}>Mkt Cap</span>
                        <span style={{ fontWeight: '600' }}>{details.mktCap || '-'}</span>
                      </div>
                      <div>
                        <span style={{ color: '#94a3b8', display: 'block', fontSize: '0.7rem' }}>P/E Ratio</span>
                        <span style={{ fontWeight: '600' }}>{details.pe || '-'}</span>
                      </div>
                      <div>
                        <span style={{ color: '#94a3b8', display: 'block', fontSize: '0.7rem' }}>Div Yield</span>
                        <span style={{ fontWeight: '600' }}>{details.yield || '-'}</span>
                      </div>
                    </div>

                    <StockChart data={stockHistory[ticker] || []} color={chartColor} />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Modal Rendering */}
        {selectedStock && (
          <StockModal
            ticker={selectedStock}
            price={stockData[selectedStock]}
            data={marketDetails[selectedStock] || {}}
            onClose={handleCloseModal}
            chartColor={getPriceDirection(selectedStock) === 'up' ? '#10b981' : getPriceDirection(selectedStock) === 'down' ? '#ef4444' : '#6366f1'}
            balance={balance}
            holdings={holdings[selectedStock] || 0}
            onBuy={buyStock}
            onSell={sellStock}
          />
        )}
      </main>
    </div>
  );
}

export default App;