# ◈ Vertex - Institutional Dashboard

Vertex is a premium, real-time stock trading simulation dashboard designed for institutional-grade monitoring and analysis. It provides live market data, interactive candlestick charts, and a fully functional simulated trading environment.

## ✨ Features

- **Real-Time Market Data**: Live price updates for 15+ major stocks (Google, Tesla, Apple, etc.) powered by specific Socket.io rooms.
- **Interactive Charts**: Sparkline-style candlestick charts with neon accents and volatility simulation.
- **Trading Engine**:
    - **Virtual Wallet**: Start with **₹20,000** virtual currency.
    - **Buy & Sell**: Execute instant market orders.
    - **Portfolio Tracking**: Real-time position (holdings) and balance updates.
- **Rich Stock Details**: Click any stock to view sector, company bio, P/E ratio, Market Cap, and Dividend Yield in a glassmorphic modal.
- **Institutional UI**: sleek, dark-mode interface with glassmorphism, smooth animations, and responsive layout.
- **Secure Access**: Toggle between Login and Sign Up modes to access the dashboard.

## 🛠️ Tech Stack

### Client
- **React 18** (Vite)
- **ApexCharts** (Candlestick Data Visualization)
- **Socket.io-client** (Real-time communication)
- **CSS3 Variables** (Modern Dark Theme System)

### Server
- **Node.js & Express**
- **Socket.io** (WebSockets)
- **Mock Data Engine** (Simulated Volatility & Market Maker)

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd stock-broker-dashboard
   ```

2. **Setup the Server**
   ```bash
   cd server
   npm install
   node index.js
   ```
   > The server will run on `http://localhost:3001`

3. **Setup the Client**
   Open a new terminal:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   > The client will be available at `http://localhost:5173`

## 📖 Usage

1. **Login**: Use any Email/ID and Password to access the system (or switch to Sign Up to enter your name).
2. **Watch**: The sidebar automatically populates with available stocks.
3. **Analyze**: Click on a stock card to open the **Vertex Modal** for deep dives and bio.
4. **Trade**: Inside the modal, switch between **Buy** and **Sell** tabs to execute trades against your ₹20,000 balance.

## 🎨 System Architecture

- **Socket Architecture**: The server emits `price-update` events for specific tickers. The client subscribes only to the stocks the user is watching.
- **OHLC Aggregation**: The client aggregates raw real-time price ticks into 5-second candlestick bars for charting.

---
Built with 💙 by Vijay using Vertex Technology.
