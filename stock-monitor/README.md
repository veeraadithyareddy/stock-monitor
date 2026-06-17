# 📈 Real-time Stock Monitor — Java Edition

A full-stack real-time stock monitoring application built with **Spring Boot** (Java) backend and **React + Vite** frontend, connected via **WebSocket / STOMP** protocol with **Geometric Brownian Motion** price simulation.

---

## 🏗️ Architecture

```
stock-monitor/
├── backend/          ← Spring Boot 3 (Java 17)
│   └── src/main/java/com/stockmonitor/
│       ├── StockMonitorApplication.java   ← Entry point
│       ├── config/
│       │   ├── WebSocketConfig.java       ← STOMP over SockJS
│       │   └── SecurityConfig.java        ← CORS + Security
│       ├── model/
│       │   └── Stock.java                 ← Stock entity
│       ├── service/
│       │   ├── StockMarketService.java    ← GBM price engine
│       │   └── StockBroadcastService.java ← Scheduled WS broadcaster
│       └── controller/
│           └── StockController.java       ← REST API
│
└── frontend/         ← React 18 + Vite
    └── src/
        ├── App.jsx
        ├── hooks/
        │   └── useStockWebSocket.js       ← STOMP client hook
        ├── components/
        │   ├── Header.jsx                 ← Connection status bar
        │   ├── SummaryBar.jsx             ← Market metrics
        │   ├── PriceChart.jsx             ← Recharts line chart
        │   ├── StockTable.jsx             ← Watchlist table
        │   ├── Sparkline.jsx              ← SVG mini-charts
        │   └── AddStockModal.jsx          ← Add stock form
        └── utils/
            └── format.js                  ← Number formatters
```

---

## ✅ Prerequisites

| Tool       | Version     |
|------------|-------------|
| Java       | 17 or 21+   |
| Maven      | 3.8+        |
| Node.js    | 18+         |
| npm        | 9+          |

---

## 🚀 Quick Start

### 1. Start the Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
```

The server starts on **http://localhost:8080**

### 2. Start the Frontend (React + Vite)

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**

---

## 🌐 API Reference

### REST Endpoints

| Method | URL                      | Description              |
|--------|--------------------------|--------------------------|
| GET    | `/api/stocks`            | Get all stocks           |
| GET    | `/api/stocks/{ticker}`   | Get single stock         |
| GET    | `/api/stocks/summary`    | Get market summary       |
| POST   | `/api/stocks`            | Add a stock to watchlist |
| DELETE | `/api/stocks/{ticker}`   | Remove a stock           |

**POST /api/stocks body:**
```json
{
  "ticker": "NVDA",
  "name":   "NVIDIA Corp.",
  "sector": "Semiconductors",
  "price":  875.30
}
```

### WebSocket Topics (STOMP)

| Topic            | Description                       | Frequency |
|------------------|-----------------------------------|-----------|
| `/topic/stocks`  | Full stock list with updated prices | Every 1s |
| `/topic/summary` | Market-wide summary metrics       | Every 1s  |

**Connect via SockJS:**
```
ws://localhost:8080/ws
```

---

## ⚙️ Features

- **Real-time WebSocket streaming** — prices pushed every second to all connected clients
- **GBM price engine** — Geometric Brownian Motion with per-stock volatility parameters
- **Recharts line chart** — 30s / 1m / 2m historical price view, per-ticker toggle
- **Flash animations** — cells flash green/red on every price change
- **Sparkline mini-charts** — per-row 20-tick trend indicator
- **Volume bars** — relative volume display with progress bar
- **Sortable table** — click any column header to sort ascending/descending
- **Add / Remove stocks** — REST API + live UI update
- **Connection status** — live badge shows WebSocket connection state
- **Market summary** — gainers/losers count, top gainer, top loser, avg change

---

## 🔧 Configuration

Backend config in `backend/src/main/resources/application.properties`:

```properties
server.port=8080                    # Change backend port
```

Frontend proxy in `frontend/vite.config.js` — update target if backend port changes:
```js
proxy: {
  '/api': { target: 'http://localhost:8080' },
  '/ws':  { target: 'http://localhost:8080', ws: true },
}
```

---

## 🛠️ Build for Production

**Backend JAR:**
```bash
cd backend
mvn clean package
java -jar target/stock-monitor-backend-1.0.0.jar
```

**Frontend build:**
```bash
cd frontend
npm run build
# Static files output to frontend/dist/
```

---

## 📦 Tech Stack

| Layer     | Technology                         |
|-----------|------------------------------------|
| Backend   | Java 17, Spring Boot 3.2           |
| WebSocket | Spring WebSocket + STOMP + SockJS  |
| REST      | Spring MVC                         |
| Security  | Spring Security (CORS config)      |
| Frontend  | React 18, Vite 5                   |
| Charts    | Recharts 2                         |
| WS Client | @stomp/stompjs + sockjs-client     |
| Styling   | CSS Modules                        |

---

## 👨‍💻 Author

Built by **Adithya** — B.Tech IT, RMK Engineering College
