const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow your React Client
        methods: ["GET", "POST"]
    }
});

// 1. Supported Stocks (Expanded)
// 1. Supported Stocks (Expanded)
const STOCKS = [
    'GOOG', 'TSLA', 'AMZN', 'META', 'NVDA',
    'AAPL', 'MSFT', 'NFLX', 'DIS', 'JPM',
    'UBER', 'ABNB', 'INTC', 'AMD', 'KO'
];

// 2. Mock Market Data (Static for now)
const MARKET_DATA = {
    'GOOG': {
        name: 'Alphabet Inc.', pe: 28.5, mktCap: '1.7T', yield: '0.00%', sector: 'Technology',
        desc: 'Alphabet Inc. is a holding company that gives ambitious projects the resources, freedom, and focus to make them into the next big thing. Major products include Google, YouTube, and Android.'
    },
    'TSLA': {
        name: 'Tesla Inc.', pe: 68.2, mktCap: '750B', yield: '0.00%', sector: 'Automotive',
        desc: 'Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, and energy generation and storage systems in the United States, China, and internationally.'
    },
    'AMZN': {
        name: 'Amazon.com', pe: 55.4, mktCap: '1.3T', yield: '0.00%', sector: 'Consumer Cyclical',
        desc: 'Amazon.com, Inc. engages in the retail sale of consumer products and subscriptions in North America and internationally. It operates through three segments: North America, International, and AWS.'
    },
    'META': {
        name: 'Meta Platforms', pe: 22.1, mktCap: '800B', yield: '0.00%', sector: 'Technology',
        desc: 'Meta Platforms, Inc. engages in the development of products that enable people to connect and share with friends and family through mobile devices, personal computers, virtual reality headsets, and wearables.'
    },
    'NVDA': {
        name: 'NVIDIA Corp', pe: 95.8, mktCap: '1.1T', yield: '0.04%', sector: 'Semiconductors',
        desc: 'NVIDIA Corporation provides graphics, and compute and networking solutions in the United States, Taiwan, China, and internationally.'
    },
    'AAPL': {
        name: 'Apple Inc.', pe: 29.3, mktCap: '2.8T', yield: '0.55%', sector: 'Technology',
        desc: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide.'
    },
    'MSFT': {
        name: 'Microsoft Corp', pe: 32.1, mktCap: '2.4T', yield: '0.88%', sector: 'Technology',
        desc: 'Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide.'
    },
    'NFLX': {
        name: 'Netflix Inc.', pe: 42.5, mktCap: '180B', yield: '0.00%', sector: 'Communication Services',
        desc: 'Netflix, Inc. provides entertainment services. It offers TV series, documentaries, feature films, and mobile games across various genres and languages.'
    },
    'DIS': {
        name: 'Disney', pe: 44.2, mktCap: '150B', yield: '0.65%', sector: 'Communication Services',
        desc: 'The Walt Disney Company operates as an entertainment company worldwide. It operates through extensive media networks and parks experiences.'
    },
    'JPM': {
        name: 'JPMorgan Chase', pe: 10.5, mktCap: '420B', yield: '2.50%', sector: 'Financial Services',
        desc: 'JPMorgan Chase & Co. operates as a financial services company worldwide. It is a leader in investment banking, financial services for consumers and small businesses.'
    },
    'UBER': {
        name: 'Uber Tech', pe: 85.2, mktCap: '140B', yield: '0.00%', sector: 'Technology',
        desc: 'Uber Technologies, Inc. develops and operates proprietary technology applications in the United States, Canada, Latin America, Europe, the Middle East, Africa, and Asia Pacific.'
    },
    'ABNB': {
        name: 'Airbnb Inc.', pe: 38.6, mktCap: '95B', yield: '0.00%', sector: 'Consumer Cyclical',
        desc: 'Airbnb, Inc. operates a platform that enables hosts to offer stays and experiences to guests worldwide.'
    },
    'INTC': {
        name: 'Intel Corp', pe: 85.4, mktCap: '180B', yield: '1.50%', sector: 'Semiconductors',
        desc: 'Intel Corporation designs, manufactures, and sells essential technologies for the cloud, smart, and connected devices for retail, industrial, and consumer uses worldwide.'
    },
    'AMD': {
        name: 'AMD Inc.', pe: 145.2, mktCap: '220B', yield: '0.00%', sector: 'Semiconductors',
        desc: 'Advanced Micro Devices, Inc. operates as a semiconductor company worldwide. It operates in two segments, Computing and Graphics; and Enterprise, Embedded and Semi-Custom.'
    },
    'KO': {
        name: 'Coca-Cola', pe: 24.1, mktCap: '260B', yield: '3.10%', sector: 'Consumer Defensive',
        desc: 'The Coca-Cola Company, a beverage company, manufactures, markets, and sells various non-alcoholic beverages worldwide.'
    }
};

// 2. Mock Price Generator
// Store current prices in memory
let stockPrices = {};
// Initialize with some realistic starting values
const INITIAL_PRICES = {
    'GOOG': 150.00, 'TSLA': 200.00, 'AMZN': 130.00, 'META': 300.00, 'NVDA': 450.00,
    'AAPL': 175.00, 'MSFT': 330.00, 'NFLX': 400.00, 'DIS': 85.00, 'JPM': 145.00,
    'UBER': 65.00, 'ABNB': 140.00, 'INTC': 45.00, 'AMD': 160.00, 'KO': 60.00
};

STOCKS.forEach(stock => stockPrices[stock] = INITIAL_PRICES[stock] || 100);

// Function to update prices using a random walk
setInterval(() => {
    STOCKS.forEach(stock => {
        // Random walk: previous price + random change
        // Change is between -2.0% and +2.0% of current price to simulate volatility
        const volatility = 0.02;
        const changePercent = (Math.random() * 2 - 1) * volatility;
        const changeAmount = stockPrices[stock] * changePercent;

        let newPrice = stockPrices[stock] + changeAmount;

        // Ensure price doesn't go below 1
        if (newPrice < 1) newPrice = 1.00;

        stockPrices[stock] = parseFloat(newPrice.toFixed(2));

        // 3. Emit update ONLY to the specific "room" for this stock
        io.to(stock).emit('price-update', { ticker: stock, price: stockPrices[stock] });
    });
}, 1000); // Run every second

io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.id}`);

    // Send Static Market Data immediately
    socket.emit('market-data', { stocks: STOCKS, details: MARKET_DATA });

    // Handle Login (Just logging for demo)
    socket.on('login', (email) => {
        console.log(`User logged in: ${email}`);
        socket.emit('login-success', { email });
    });

    // Handle Subscription
    socket.on('subscribe', (ticker) => {
        if (STOCKS.includes(ticker)) {
            socket.join(ticker); // Socket joins the "room" for this stock
            // Send immediate current price so they don't wait 1 second
            socket.emit('price-update', { ticker, price: stockPrices[ticker] });
            console.log(`Socket ${socket.id} subscribed to ${ticker}`);
        }
    });

    // Handle Unsubscription
    socket.on('unsubscribe', (ticker) => {
        socket.leave(ticker);
        console.log(`Socket ${socket.id} unsubscribed from ${ticker}`);
    });

    socket.on('disconnect', () => {
        console.log('User Disconnected', socket.id);
    });
});

server.listen(3001, () => {
    console.log('SERVER RUNNING ON PORT 3001');
});