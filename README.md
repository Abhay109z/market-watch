# 📈 MarketWatch - Real-Time Dashboard

A professional, real-time market data visualization dashboard built with **React, Vite, Tailwind CSS, FastAPI, and Kafka**.

![MarketWatch Dashboard](/Users/mymackbook/.gemini/antigravity/brain/2c86d4e9-d3ec-4ec8-a036-68a9002ff50b/dashboard_verification_1771263718393.png)

## 🚀 Features

-   **Real-Time Streaming**: Live market data updates via WebSockets.
-   **Dynamic Visualization**: Interactive charts that change color (Green/Red) based on market trends.
-   **Professional Analytics**:
    -   **Ticker Tape**: Rolling marquee with key market indices.
    -   **High/Low Stats**: Daily range tracking.
    -   **Volume Indicators**: Real-time mock volume data.
-   **Currency Support**: Fully localized for **Indian Rupee (₹)**.
-   **Robust Backend**:
    -   **Kafka Integration**: Consume from live topics.
    -   **Simulation Mode**: Auto-fallback to simulated data if Kafka is unavailable.
-   **Responsive Design**: Fully optimized for Desktop, Tablet, and Mobile.

## 🛠️ Tech Stack

-   **Frontend**: React, Vite, Tailwind CSS, Recharts, Lucide React
-   **Backend**: FastAPI, Uvicorn, Python
-   **Data Pipeline**: Apache Kafka, Zookeeper (Optional)

## 📦 Installation & Setup

### Prerequisites
-   Python 3.8+
-   Node.js 16+

### 1. Setup Backend
```bash
# Install dependencies
pip install -r requirements.txt

# Start the API Server (with auto-simulation)
uvicorn src.dashboard_api:app --reload --port 8000
```

### 2. Setup Frontend
```bash
cd dashboard-ui
npm install
npm run dev
```

### 3. (Optional) Run Kafka Producer
If you have Kafka running locally:
```bash
# Start the producer
python src/producer.py
```

## 📱 Usage

Open your browser to the URL provided by Vite (usually `http://localhost:5174/`). The dashboard will automatically connect and start streaming data.

## 🔧 Simulation Mode
The backend automatically detects if Kafka is available. If not, it switches to **Simulation Mode**, generating realistic market data for testing and development.
