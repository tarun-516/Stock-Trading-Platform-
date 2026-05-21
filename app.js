// ==================== OOP Classes ====================

class Stock {
    constructor(symbol, name, price, sector) {
        this.symbol = symbol;
        this.name = name;
        this.price = price;
        this.previousPrice = price;
        this.sector = sector;
    }

    updatePrice(newPrice) {
        this.previousPrice = this.price;
        this.price = newPrice;
    }

    getChange() {
        return this.price - this.previousPrice;
    }

    getChangePercent() {
        if (this.previousPrice === 0) return 0;
        return ((this.price - this.previousPrice) / this.previousPrice) * 100;
    }
}

class Transaction {
    constructor(type, stockSymbol, quantity, price, timestamp) {
        this.id = Date.now() + Math.random().toString(36).substr(2, 9);
        this.type = type; // 'buy' or 'sell'
        this.stockSymbol = stockSymbol;
        this.quantity = quantity;
        this.price = price;
        this.total = quantity * price;
        this.timestamp = timestamp;
    }

    toJSON() {
        return {
            id: this.id,
            type: this.type,
            stockSymbol: this.stockSymbol,
            quantity: this.quantity,
            price: this.price,
            total: this.total,
            timestamp: this.timestamp
        };
    }

    static fromJSON(json) {
        const transaction = new Transaction(
            json.type,
            json.stockSymbol,
            json.quantity,
            json.price,
            json.timestamp
        );
        transaction.id = json.id;
        return transaction;
    }
}

class Portfolio {
    constructor() {
        this.holdings = {}; // { stockSymbol: { quantity, averagePrice } }
    }

    addStock(stockSymbol, quantity, price) {
        if (!this.holdings[stockSymbol]) {
            this.holdings[stockSymbol] = {
                quantity: 0,
                averagePrice: 0
            };
        }

        const holding = this.holdings[stockSymbol];
        const totalValue = (holding.quantity * holding.averagePrice) + (quantity * price);
        holding.quantity += quantity;
        holding.averagePrice = totalValue / holding.quantity;
    }

    removeStock(stockSymbol, quantity) {
        if (!this.holdings[stockSymbol]) {
            throw new Error(`No holdings found for ${stockSymbol}`);
        }

        const holding = this.holdings[stockSymbol];
        if (holding.quantity < quantity) {
            throw new Error(`Insufficient quantity of ${stockSymbol}`);
        }

        holding.quantity -= quantity;

        if (holding.quantity === 0) {
            delete this.holdings[stockSymbol];
        }
    }

    getHolding(stockSymbol) {
        return this.holdings[stockSymbol] || null;
    }

    getAllHoldings() {
        return this.holdings;
    }

    toJSON() {
        return {
            holdings: this.holdings
        };
    }

    static fromJSON(json) {
        const portfolio = new Portfolio();
        portfolio.holdings = json.holdings;
        return portfolio;
    }
}

class User {
    constructor(name, email, mobile, initialBalance) {
        this.id = Date.now().toString();
        this.name = name;
        this.email = email;
        this.mobile = mobile;
        this.balance = initialBalance;
        this.initialBalance = initialBalance;
        this.portfolio = new Portfolio();
        this.transactions = [];
        this.createdAt = new Date().toISOString();
    }

    addTransaction(transaction) {
        this.transactions.push(transaction);
    }

    getTransactions() {
        return this.transactions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    updateBalance(amount) {
        this.balance += amount;
    }

    getTotalPortfolioValue(market) {
        let totalValue = this.balance;
        const holdings = this.portfolio.getAllHoldings();

        for (const symbol in holdings) {
            const stock = market.getStock(symbol);
            if (stock) {
                const holding = holdings[symbol];
                totalValue += holding.quantity * stock.price;
            }
        }

        return totalValue;
    }

    getProfitLoss(market) {
        return this.getTotalPortfolioValue(market) - this.initialBalance;
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            mobile: this.mobile,
            balance: this.balance,
            initialBalance: this.initialBalance,
            portfolio: this.portfolio.toJSON(),
            transactions: this.transactions.map(t => t.toJSON()),
            createdAt: this.createdAt
        };
    }

    static fromJSON(json) {
        const user = new User(json.name, json.email, json.mobile, json.initialBalance);
        user.id = json.id;
        user.balance = json.balance;
        user.portfolio = Portfolio.fromJSON(json.portfolio);
        user.transactions = json.transactions.map(t => Transaction.fromJSON(t));
        user.createdAt = json.createdAt;
        return user;
    }
}

class Market {
    constructor() {
        this.stocks = {};
        this.initializeStocks();
    }

    initializeStocks() {
        const initialStocks = [
            { symbol: 'AAPL', name: 'Apple Inc.', price: 175.50, sector: 'Technology' },
            { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 135.20, sector: 'Technology' },
            { symbol: 'MSFT', name: 'Microsoft Corp.', price: 378.90, sector: 'Technology' },
            { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 178.25, sector: 'Consumer' },
            { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.50, sector: 'Automotive' },
            { symbol: 'META', name: 'Meta Platforms', price: 505.75, sector: 'Technology' },
            { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 875.30, sector: 'Technology' },
            { symbol: 'JPM', name: 'JPMorgan Chase', price: 198.40, sector: 'Finance' }
        ];

        initialStocks.forEach(stock => {
            this.stocks[stock.symbol] = new Stock(stock.symbol, stock.name, stock.price, stock.sector);
        });
    }

    getStock(symbol) {
        return this.stocks[symbol];
    }

    getAllStocks() {
        return Object.values(this.stocks);
    }

    simulateMarket() {
        Object.values(this.stocks).forEach(stock => {
            const changePercent = (Math.random() - 0.5) * 4; // -2% to +2%
            const newPrice = stock.price * (1 + changePercent / 100);
            stock.updatePrice(Math.max(1, newPrice)); // Ensure price doesn't go below 1
        });
    }

    toJSON() {
        return {
            stocks: Object.fromEntries(
                Object.entries(this.stocks).map(([symbol, stock]) => [
                    symbol,
                    {
                        symbol: stock.symbol,
                        name: stock.name,
                        price: stock.price,
                        previousPrice: stock.previousPrice,
                        sector: stock.sector
                    }
                ])
            )
        };
    }

    static fromJSON(json) {
        const market = new Market();
        market.stocks = {};
        Object.entries(json.stocks).forEach(([symbol, stockData]) => {
            const stock = new Stock(stockData.symbol, stockData.name, stockData.price, stockData.sector);
            stock.previousPrice = stockData.previousPrice;
            market.stocks[symbol] = stock;
        });
        return market;
    }
}

// ==================== Data Persistence Layer ====================

class DataManager {
    static STORAGE_KEYS = {
        USERS: 'stock_trading_users',
        CURRENT_USER: 'stock_trading_current_user',
        MARKET: 'stock_trading_market'
    };

    static saveUsers(users) {
        localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(users));
    }

    static loadUsers() {
        const data = localStorage.getItem(this.STORAGE_KEYS.USERS);
        if (!data) return [];
        return JSON.parse(data).map(userJson => User.fromJSON(userJson));
    }

    static saveCurrentUser(userId) {
        localStorage.setItem(this.STORAGE_KEYS.CURRENT_USER, userId);
    }

    static loadCurrentUser() {
        return localStorage.getItem(this.STORAGE_KEYS.CURRENT_USER);
    }

    static clearCurrentUser() {
        localStorage.removeItem(this.STORAGE_KEYS.CURRENT_USER);
    }

    static saveMarket(market) {
        localStorage.setItem(this.STORAGE_KEYS.MARKET, JSON.stringify(market.toJSON()));
    }

    static loadMarket() {
        const data = localStorage.getItem(this.STORAGE_KEYS.MARKET);
        if (!data) return new Market();
        return Market.fromJSON(JSON.parse(data));
    }
}

// ==================== Application State ====================

class TradingApp {
    constructor() {
        this.users = DataManager.loadUsers();
        this.currentUser = null;
        this.market = DataManager.loadMarket();
        this.simulationInterval = null;
        this.isSimulating = false;

        this.initializeEventListeners();
        this.checkExistingSession();
    }

    initializeEventListeners() {
        // Auth tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchAuthTab(e.target.dataset.tab));
        });

        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));

        // Register form
        document.getElementById('register-form').addEventListener('submit', (e) => this.handleRegister(e));

        // Dashboard buttons
        document.getElementById('logout-btn').addEventListener('click', () => this.handleLogout());
        document.getElementById('switch-user-btn').addEventListener('click', () => this.showSwitchUserModal());
        document.getElementById('close-modal-btn').addEventListener('click', () => this.hideSwitchUserModal());

        // Market controls
        document.getElementById('refresh-market-btn').addEventListener('click', () => this.refreshMarket());
        document.getElementById('toggle-simulation-btn').addEventListener('click', () => this.toggleSimulation());

        // Trading
        document.getElementById('buy-btn').addEventListener('click', () => this.handleBuy());
        document.getElementById('sell-btn').addEventListener('click', () => this.handleSell());

        // Trade stock selection
        document.getElementById('trade-stock').addEventListener('change', () => this.updateTradeInfo());
    }

    switchAuthTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));

        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        document.getElementById(`${tab}-form`).classList.add('active');
        document.getElementById('auth-error').textContent = '';
    }

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const mobile = document.getElementById('login-mobile').value;

        const user = this.users.find(u => u.email === email && u.mobile === mobile);

        if (user) {
            this.setCurrentUser(user);
        } else {
            this.showAuthError('Invalid email or mobile number');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const mobile = document.getElementById('register-mobile').value;
        const balance = parseFloat(document.getElementById('register-balance').value);

        // Check if user already exists
        if (this.users.some(u => u.email === email || u.mobile === mobile)) {
            this.showAuthError('User with this email or mobile number already exists');
            return;
        }

        const newUser = new User(name, email, mobile, balance);
        this.users.push(newUser);
        DataManager.saveUsers(this.users);
        this.setCurrentUser(newUser);
    }

    showAuthError(message) {
        document.getElementById('auth-error').textContent = message;
    }

    setCurrentUser(user) {
        this.currentUser = user;
        DataManager.saveCurrentUser(user.id);
        this.showDashboard();
    }

    checkExistingSession() {
        const userId = DataManager.loadCurrentUser();
        if (userId) {
            const user = this.users.find(u => u.id === userId);
            if (user) {
                this.currentUser = user;
                this.showDashboard();
            }
        }
    }

    handleLogout() {
        this.currentUser = null;
        DataManager.clearCurrentUser();
        this.stopSimulation();
        this.showAuthSection();
    }

    showAuthSection() {
        document.getElementById('auth-section').classList.remove('hidden');
        document.getElementById('dashboard-section').classList.add('hidden');
    }

    showDashboard() {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('dashboard-section').classList.remove('hidden');
        this.updateDashboard();
    }

    showSwitchUserModal() {
        const userList = document.getElementById('user-list');
        userList.innerHTML = '';

        this.users.forEach(user => {
            const userItem = document.createElement('div');
            userItem.className = 'user-item';
            userItem.innerHTML = `
                <h3>${user.name}</h3>
                <p>${user.email} | ${user.mobile}</p>
            `;
            userItem.addEventListener('click', () => {
                this.setCurrentUser(user);
                this.hideSwitchUserModal();
            });
            userList.appendChild(userItem);
        });

        document.getElementById('switch-user-modal').classList.remove('hidden');
    }

    hideSwitchUserModal() {
        document.getElementById('switch-user-modal').classList.add('hidden');
    }

    updateDashboard() {
        if (!this.currentUser) return;

        // Update user info
        document.getElementById('current-user-name').textContent = this.currentUser.name;
        document.getElementById('current-user-balance').textContent = `$${this.currentUser.balance.toFixed(2)}`;

        // Update market data
        this.renderMarketData();

        // Update trade stock options
        this.updateTradeStockOptions();

        // Update portfolio
        this.renderPortfolio();

        // Update transaction history
        this.renderTransactionHistory();
    }

    renderMarketData() {
        const marketGrid = document.getElementById('market-data');
        marketGrid.innerHTML = '';

        this.market.getAllStocks().forEach(stock => {
            const change = stock.getChange();
            const changePercent = stock.getChangePercent();
            const changeClass = change >= 0 ? 'positive' : 'negative';
            const changeSign = change >= 0 ? '+' : '';

            const stockCard = document.createElement('div');
            stockCard.className = 'stock-card';
            stockCard.innerHTML = `
                <h3>${stock.symbol}</h3>
                <p style="font-size: 14px; opacity: 0.9;">${stock.name}</p>
                <div class="price">$${stock.price.toFixed(2)}</div>
                <div class="change ${changeClass}">
                    ${changeSign}${change.toFixed(2)} (${changeSign}${changePercent.toFixed(2)}%)
                </div>
            `;
            marketGrid.appendChild(stockCard);
        });
    }

    updateTradeStockOptions() {
        const select = document.getElementById('trade-stock');
        select.innerHTML = '';

        this.market.getAllStocks().forEach(stock => {
            const option = document.createElement('option');
            option.value = stock.symbol;
            option.textContent = `${stock.symbol} - ${stock.name} ($${stock.price.toFixed(2)})`;
            select.appendChild(option);
        });
    }

    updateTradeInfo() {
        // Update the selected option text with current price
        const select = document.getElementById('trade-stock');
        const stock = this.market.getStock(select.value);
        if (stock) {
            select.value = stock.symbol;
            this.updateTradeStockOptions();
            select.value = stock.symbol;
        }
    }

    handleBuy() {
        const stockSymbol = document.getElementById('trade-stock').value;
        const quantity = parseInt(document.getElementById('trade-quantity').value);

        if (quantity <= 0) {
            this.showTradeMessage('Invalid quantity', 'error');
            return;
        }

        const stock = this.market.getStock(stockSymbol);
        if (!stock) {
            this.showTradeMessage('Stock not found', 'error');
            return;
        }

        const totalCost = stock.price * quantity;

        if (this.currentUser.balance < totalCost) {
            this.showTradeMessage('Insufficient balance', 'error');
            return;
        }

        // Execute buy
        this.currentUser.updateBalance(-totalCost);
        this.currentUser.portfolio.addStock(stockSymbol, quantity, stock.price);

        const transaction = new Transaction('buy', stockSymbol, quantity, stock.price, new Date().toISOString());
        this.currentUser.addTransaction(transaction);

        // Save data
        this.saveCurrentUserData();
        this.updateDashboard();
        this.showTradeMessage(`Successfully bought ${quantity} shares of ${stockSymbol}`, 'success');
    }

    handleSell() {
        const stockSymbol = document.getElementById('trade-stock').value;
        const quantity = parseInt(document.getElementById('trade-quantity').value);

        if (quantity <= 0) {
            this.showTradeMessage('Invalid quantity', 'error');
            return;
        }

        const stock = this.market.getStock(stockSymbol);
        if (!stock) {
            this.showTradeMessage('Stock not found', 'error');
            return;
        }

        const holding = this.currentUser.portfolio.getHolding(stockSymbol);
        if (!holding || holding.quantity < quantity) {
            this.showTradeMessage('Insufficient stock holdings', 'error');
            return;
        }

        // Execute sell
        const totalRevenue = stock.price * quantity;
        this.currentUser.updateBalance(totalRevenue);
        this.currentUser.portfolio.removeStock(stockSymbol, quantity);

        const transaction = new Transaction('sell', stockSymbol, quantity, stock.price, new Date().toISOString());
        this.currentUser.addTransaction(transaction);

        // Save data
        this.saveCurrentUserData();
        this.updateDashboard();
        this.showTradeMessage(`Successfully sold ${quantity} shares of ${stockSymbol}`, 'success');
    }

    showTradeMessage(message, type) {
        const messageDiv = document.getElementById('trade-message');
        messageDiv.textContent = message;
        messageDiv.className = `trade-message ${type}`;
        setTimeout(() => {
            messageDiv.textContent = '';
            messageDiv.className = 'trade-message';
        }, 3000);
    }

    renderPortfolio() {
        const totalValue = this.currentUser.getTotalPortfolioValue(this.market);
        const profitLoss = this.currentUser.getProfitLoss(this.market);
        const profitLossClass = profitLoss >= 0 ? 'positive' : 'negative';

        document.getElementById('portfolio-total-value').textContent = `$${totalValue.toFixed(2)}`;
        document.getElementById('portfolio-profit-loss').textContent = `$${profitLoss.toFixed(2)}`;
        document.getElementById('portfolio-profit-loss').style.color = profitLoss >= 0 ? '#28a745' : '#dc3545';
        document.getElementById('portfolio-cash-balance').textContent = `$${this.currentUser.balance.toFixed(2)}`;

        const portfolioGrid = document.getElementById('portfolio-holdings');
        portfolioGrid.innerHTML = '';

        const holdings = this.currentUser.portfolio.getAllHoldings();

        if (Object.keys(holdings).length === 0) {
            portfolioGrid.innerHTML = '<p style="text-align: center; color: #666;">No holdings yet. Start trading!</p>';
            return;
        }

        Object.entries(holdings).forEach(([symbol, holding]) => {
            const stock = this.market.getStock(symbol);
            if (stock) {
                const currentValue = holding.quantity * stock.price;
                const costBasis = holding.quantity * holding.averagePrice;
                const profitLoss = currentValue - costBasis;
                const profitLossClass = profitLoss >= 0 ? '#28a745' : '#dc3545';

                const holdingCard = document.createElement('div');
                holdingCard.className = 'holding-card';
                holdingCard.innerHTML = `
                    <h3>${symbol} - ${stock.name}</h3>
                    <div class="holding-details">
                        <div class="detail">
                            <span>Quantity</span>
                            <span>${holding.quantity}</span>
                        </div>
                        <div class="detail">
                            <span>Avg Price</span>
                            <span>$${holding.averagePrice.toFixed(2)}</span>
                        </div>
                        <div class="detail">
                            <span>Current Price</span>
                            <span>$${stock.price.toFixed(2)}</span>
                        </div>
                        <div class="detail">
                            <span>Current Value</span>
                            <span>$${currentValue.toFixed(2)}</span>
                        </div>
                        <div class="detail">
                            <span>Profit/Loss</span>
                            <span style="color: ${profitLossClass};">$${profitLoss.toFixed(2)}</span>
                        </div>
                    </div>
                `;
                portfolioGrid.appendChild(holdingCard);
            }
        });
    }

    renderTransactionHistory() {
        const transactionList = document.getElementById('transaction-history');
        transactionList.innerHTML = '';

        const transactions = this.currentUser.getTransactions();

        if (transactions.length === 0) {
            transactionList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No transactions yet.</p>';
            return;
        }

        transactions.forEach(transaction => {
            const transactionItem = document.createElement('div');
            transactionItem.className = 'transaction-item';
            transactionItem.innerHTML = `
                <div class="type ${transaction.type}">${transaction.type.toUpperCase()}</div>
                <div class="detail">
                    <span>Stock</span>
                    <span>${transaction.stockSymbol}</span>
                </div>
                <div class="detail">
                    <span>Quantity</span>
                    <span>${transaction.quantity}</span>
                </div>
                <div class="detail">
                    <span>Price</span>
                    <span>$${transaction.price.toFixed(2)}</span>
                </div>
                <div class="detail">
                    <span>Total</span>
                    <span>$${transaction.total.toFixed(2)}</span>
                </div>
                <div class="detail">
                    <span>Date</span>
                    <span>${new Date(transaction.timestamp).toLocaleString()}</span>
                </div>
            `;
            transactionList.appendChild(transactionItem);
        });
    }

    refreshMarket() {
        this.market.simulateMarket();
        DataManager.saveMarket(this.market);
        this.updateDashboard();
    }

    toggleSimulation() {
        const btn = document.getElementById('toggle-simulation-btn');

        if (this.isSimulating) {
            this.stopSimulation();
            btn.textContent = 'Start Simulation';
        } else {
            this.startSimulation();
            btn.textContent = 'Stop Simulation';
        }
    }

    startSimulation() {
        this.isSimulating = true;
        this.simulationInterval = setInterval(() => {
            this.market.simulateMarket();
            DataManager.saveMarket(this.market);
            this.updateDashboard();
        }, 3000); // Update every 3 seconds
    }

    stopSimulation() {
        this.isSimulating = false;
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
    }

    saveCurrentUserData() {
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            this.users[userIndex] = this.currentUser;
            DataManager.saveUsers(this.users);
        }
    }
}

// ==================== Initialize Application ====================

document.addEventListener('DOMContentLoaded', () => {
    window.app = new TradingApp();
});
