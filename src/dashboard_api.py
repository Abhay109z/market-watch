from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json
import asyncio
import random
import time
import pandas as pd
import yfinance as yf
from datetime import datetime

app = FastAPI()

# Allow the React app (port 5173) to talk to FastAPI (port 8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------
# DATABASE / SIMULATION LOGIC
# ---------------------------------------------------------

# In a real scenario, this would connect to PostgreSQL using SQLAlchemy.
# For this demo/containerization, we'll keep it simple with simulation + optional yfinance fetching.

# Global state to hold the latest price
current_price = 202800.00
last_update_time = time.time()

def fetch_live_price():
    """Optional: Fetch real price from Yahoo Finance if needed."""
    try:
        data = yf.download("GC=F", period="1d", interval="1m", progress=False)
        if not data.empty:
            return data['Close'].iloc[-1]
    except Exception as e:
        print(f"Error fetching yfinance data: {e}")
    return None

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    global current_price
    await websocket.accept()
    print("🚀 Dashboard Connected")
    
    try:
        while True:
            # --- SIMULATION LOGIC ---
            # Generate smooth Random Walk data
            # Random Walk: Change by -50 to +50 INR
            change = random.uniform(-50, 50)
            current_price += change
            
            # Occasionally valid data format:
            payload = {
                "symbol": "GOLD",
                "price": round(current_price, 2),
                "timestamp": time.time(),
                "currency": "INR"
            }
            # print(f"🔮 [DATA] Sending: {payload}")
            await websocket.send_json(payload)
            await asyncio.sleep(1) # Faster updates (1s) for smoother feel
                
    except WebSocketDisconnect:
        print("🔌 Client disconnected")
    except Exception as e:
        print(f"❌ Connection error: {e}")