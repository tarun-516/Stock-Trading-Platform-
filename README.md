# Stock Trading Platform

A comprehensive stock trading simulation platform built with vanilla JavaScript, featuring user authentication, real-time market data, portfolio tracking, and transaction history.

## Features

### Authentication
- **User Registration**: Create new accounts with name, email, mobile number, and initial balance
- **User Login**: Access your account using email and mobile number
- **Switch User**: Easily switch between different user accounts
- **Session Persistence**: Stay logged in even after closing the browser

### Market Data
- **8 Real-time Stocks**: AAPL, GOOGL, MSFT, AMZN, TSLA, META, NVDA, JPM
- **Live Price Updates**: Refresh market data manually or enable auto-simulation
- **Price Change Indicators**: Visual indicators for price increases (green) and decreases (red)
- **Market Simulation**: Automatic price updates every 3 seconds when enabled

### Trading
- **Buy Stocks**: Purchase stocks with your available balance
- **Sell Stocks**: Sell your holdings at current market prices
- **Real-time Validation**: Checks for sufficient balance and stock holdings
- **Transaction Confirmation**: Clear success/error messages for all trades

### Portfolio Tracking
- **Holdings Overview**: View all your stock holdings with details
- **Portfolio Value**: Total value of your portfolio (cash + stocks)
- **Profit/Loss Calculation**: Track your overall profit or loss
- **Per-Stock Analysis**: See profit/loss for each individual holding
- **Average Price Tracking**: Track the average purchase price of each stock

### Transaction History
- **Complete History**: View all your buy and sell transactions
- **Detailed Records**: Stock symbol, quantity, price, total, and timestamp
- **Chronological Order**: Transactions sorted by date (newest first)
- **Type Indicators**: Color-coded buy (green) and sell (red) transactions

### Data Persistence
- **localStorage**: All data persisted in browser's localStorage
- **Auto-Save**: Data automatically saved after every transaction
- **Cross-Session**: Data persists across browser sessions
- **Multiple Users**: Support for multiple user accounts

## Technical Implementation

### Object-Oriented Programming (OOP)

The application uses OOP principles with the following classes:

#### Stock Class
- Represents a single stock with symbol, name, price, and sector
- Methods for price updates and change calculations
- Tracks previous price for change percentage calculations

#### Transaction Class
- Records buy/sell transactions with all relevant details
- Generates unique transaction IDs
- Supports JSON serialization for persistence

#### Portfolio Class
- Manages stock holdings with quantity and average price tracking
- Methods for adding/removing stocks
- Calculates average purchase price automatically

#### User Class
- Represents a user with authentication credentials
- Manages balance, portfolio, and transaction history
- Calculates total portfolio value and profit/loss
- Supports JSON serialization for persistence

#### Market Class
- Manages the stock market with 8 predefined stocks
- Simulates market price movements
- Supports JSON serialization for persistence

#### DataManager Class
- Handles all localStorage operations
- Provides methods for saving/loading users, market data, and current user session
- Centralized data persistence layer

### File Structure

```
Stock-Trading-Platform/
├── index.html          # Main HTML structure
├── styles.css          # CSS styling with modern UI
├── app.js              # JavaScript application logic
└── README.md           # Documentation
```

## How to Use

### Getting Started

1. Open `index.html` in a web browser
2. Register a new account or login with existing credentials
3. Start trading!

### Registration

1. Click the "Register" tab
2. Enter your full name, email, and mobile number
3. Set your initial balance (minimum $1000)
4. Click "Register" to create your account

### Trading

1. Select a stock from the dropdown menu
2. Enter the quantity you want to buy or sell
3. Click "Buy" or "Sell" to execute the trade
4. View the result in the trade message area

### Market Simulation

1. Click "Refresh Market" to manually update stock prices
2. Click "Start Simulation" to enable automatic price updates every 3 seconds
3. Click "Stop Simulation" to disable automatic updates

### Portfolio Management

1. View your current holdings in the Portfolio section
2. See total portfolio value, profit/loss, and cash balance
3. Track individual stock performance with profit/loss indicators

### Transaction History

1. Scroll through the Transaction History section
2. View all your past trades with full details
3. Transactions are color-coded by type (buy/sell)

### Switching Users

1. Click "Switch User" in the header
2. Select a user from the list
3. You'll be logged in as the selected user

### Logout

1. Click "Logout" in the header
2. You'll be returned to the login screen
3. Your session data is preserved for next login

## Stock List

The platform includes 8 stocks from various sectors:

| Symbol | Name | Sector |
|--------|------|--------|
| AAPL | Apple Inc. | Technology |
| GOOGL | Alphabet Inc. | Technology |
| MSFT | Microsoft Corp. | Technology |
| AMZN | Amazon.com Inc. | Consumer |
| TSLA | Tesla Inc. | Automotive |
| META | Meta Platforms | Technology |
| NVDA | NVIDIA Corp. | Technology |
| JPM | JPMorgan Chase | Finance |

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

Requires localStorage support (available in all modern browsers).

## Data Storage

All data is stored in the browser's localStorage under the following keys:

- `stock_trading_users`: Array of all user accounts
- `stock_trading_current_user`: ID of currently logged-in user
- `stock_trading_market`: Current market data with stock prices

To clear all data, open browser DevTools → Application → Local Storage and delete the entries, or use:

```javascript
localStorage.clear();
```

## Future Enhancements

Potential features for future versions:

- Stock charts and graphs
- Advanced order types (limit orders, stop-loss)
- Watchlist functionality
- Stock news and information
- Portfolio performance over time charts
- Export transaction history to CSV
- Dark mode theme
- Mobile-responsive improvements
- Real stock market API integration

## License

This project is created for educational purposes as part of the CodeAlpha program.
