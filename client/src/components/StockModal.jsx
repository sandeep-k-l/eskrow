import React, { useState } from 'react';

const StockModal = ({ ticker, price, data, onClose, chartColor, balance, holdings, onBuy, onSell }) => {
    const [mode, setMode] = useState('buy'); // 'buy' or 'sell'
    const [quantity, setQuantity] = useState(1);
    const [msg, setMsg] = useState('');

    if (!ticker) return null;

    const numericPrice = parseFloat(price) || 0;
    const totalCost = quantity * numericPrice;

    const handleTransaction = () => {
        setMsg('');
        if (mode === 'buy') {
            if (onBuy(ticker, quantity, numericPrice)) {
                setMsg('Order Executed Successfully!');
            } else {
                setMsg('Insufficient Funds!');
            }
        } else {
            if (onSell(ticker, quantity, numericPrice)) {
                setMsg('Order Executed Successfully!');
            } else {
                setMsg('Insufficient Holdings!');
            }
        }
        setTimeout(() => setMsg(''), 3000);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>&times;</button>

                <div style={{ display: 'flex', gap: '2rem' }}>
                    {/* Left Column: Info */}
                    <div style={{ flex: 1 }}>
                        <div className="modal-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <h2 style={{ margin: 0, fontSize: '2rem', color: chartColor }}>{ticker}</h2>
                                <div style={{ background: '#334155', padding: '0.2rem 0.8rem', borderRadius: '1rem', fontSize: '0.8rem' }}>
                                    {data.sector || 'Unknown Sector'}
                                </div>
                            </div>
                            <h3 style={{ margin: '0.5rem 0', color: '#94a3b8', fontWeight: 400 }}>{data.name}</h3>
                            <div style={{ fontSize: '2.5rem', fontWeight: 600, color: '#f8fafc' }}>
                                <span style={{ fontSize: '1.5rem', color: '#94a3b8', marginRight: '0.2rem' }}>₹</span>
                                {numericPrice.toFixed(2)}
                            </div>
                        </div>

                        <div className="modal-body">
                            <div className="modal-stats">
                                <div className="stat-item">
                                    <span className="stat-label">Market Cap</span>
                                    <span className="stat-value">{data.mktCap || 'N/A'}</span>
                                </div>
                                <div className="stat-item">
                                    <span className="stat-label">P/E Ratio</span>
                                    <span className="stat-value">{data.pe || 'N/A'}</span>
                                </div>
                                <div className="stat-item">
                                    <span className="stat-label">Div Yield</span>
                                    <span className="stat-value">{data.yield || 'N/A'}</span>
                                </div>
                                {/* 52 Week High/Low could go here if we had data */}
                            </div>

                            <div className="modal-description">
                                <h4 style={{ marginBottom: '0.5rem', color: '#e2e8f0' }}>About {data.name}</h4>
                                <p style={{ lineHeight: '1.6', color: '#cbd5e1', fontSize: '0.9rem' }}>
                                    {data.desc || 'No description available for this company.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Trading */}
                    <div style={{ width: '300px', background: '#1e293b', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #334155' }}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase' }}>Wallet Balance</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white' }}>₹ {balance.toLocaleString()}</div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase' }}>Your Position</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white' }}>{holdings} Shares</div>
                        </div>

                        <div style={{ display: 'flex', borderBottom: '2px solid #334155', marginBottom: '1.5rem' }}>
                            <button
                                onClick={() => setMode('buy')}
                                style={{
                                    flex: 1, padding: '0.8rem', background: 'none', border: 'none', color: mode === 'buy' ? 'white' : '#64748b',
                                    borderBottom: mode === 'buy' ? '2px solid #10b981' : 'none', fontWeight: '600', cursor: 'pointer'
                                }}
                            >
                                BUY
                            </button>
                            <button
                                onClick={() => setMode('sell')}
                                style={{
                                    flex: 1, padding: '0.8rem', background: 'none', border: 'none', color: mode === 'sell' ? 'white' : '#64748b',
                                    borderBottom: mode === 'sell' ? '2px solid #ef4444' : 'none', fontWeight: '600', cursor: 'pointer'
                                }}
                            >
                                SELL
                            </button>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: '#cbd5e1', fontSize: '0.9rem' }}>Quantity</label>
                            <input
                                type="number"
                                min="1"
                                value={quantity}
                                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                                style={{
                                    width: '100%', padding: '0.8rem', background: '#0f172a', border: '1px solid #334155',
                                    color: 'white', borderRadius: '0.5rem', fontSize: '1rem'
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '0.9rem', color: '#cbd5e1' }}>
                            <span>Total {mode === 'buy' ? 'Cost' : 'Value'}</span>
                            <span style={{ fontWeight: 'bold' }}>₹ {totalCost.toFixed(2)}</span>
                        </div>

                        <button
                            onClick={handleTransaction}
                            style={{
                                width: '100%', padding: '1rem', borderRadius: '0.5rem', border: 'none', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer',
                                background: mode === 'buy' ? '#10b981' : '#ef4444', color: 'white',
                                opacity: (mode === 'buy' && balance < totalCost) || (mode === 'sell' && holdings < quantity) ? 0.5 : 1
                            }}
                            disabled={(mode === 'buy' && balance < totalCost) || (mode === 'sell' && holdings < quantity)}
                        >
                            {mode === 'buy' ? 'BUY SHARES' : 'SELL SHARES'}
                        </button>

                        {msg && <div style={{ textAlign: 'center', marginTop: '1rem', color: msg.includes('Success') ? '#10b981' : '#ef4444', fontSize: '0.9rem' }}>{msg}</div>}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default StockModal;
