from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from kafka import KafkaConsumer
from kafka.errors import NoBrokersAvailable
import json
import asyncio
import random
import time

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
# KAFKA SETUP & SIMULATION FALLBACK
# ---------------------------------------------------------

SIMULATION_MODE = False
consumer = None

try:
    consumer = KafkaConsumer(
        'market_data',
        bootstrap_servers=['localhost:9092'],
        value_deserializer=lambda x: json.loads(x.decode('utf-8')),
        auto_offset_reset='latest',
        enable_auto_commit=True,
        consumer_timeout_ms=1000 # Don't block indefinitely
    )
    print("✅ Connected to Kafka successfully!")
except Exception: # Fallback to simulation for smooth demo
    print("⚠️  Kafka not available or skipped. Switching to SIMULATION MODE.")
    SIMULATION_MODE = True
# Force Simulation for smoother demo consistency
SIMULATION_MODE = True

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("🚀 Dashboard Connected")
    
    try:

        current_sim_price = 202800.00
        while True:
            if SIMULATION_MODE:
                # --- SIMULATION LOGIC ---
                # Generate smooth Random Walk data
                # Random Walk: Change by -50 to +50 INR
                change = random.uniform(-50, 50)
                current_sim_price += change
                
                payload = {
                    "symbol": "GOLD",
                    "price": round(current_sim_price, 2),
                    "timestamp": time.time(),
                    "currency": "INR"
                }
                print(f"🔮 [SIMULATION] Sending: {payload}")
                await websocket.send_json(payload)
                await asyncio.sleep(1) # Faster updates (1s) for smoother feel
            
            else:
                # --- KAFKA LOGIC ---
                if consumer:
                    message_pack = consumer.poll(timeout_ms=500)
                    for tp, messages in message_pack.items():
                        for message in messages:
                            print(f"📡 [KAFKA] Sending: {message.value}")
                            await websocket.send_json(message.value)
                
                await asyncio.sleep(0.1) 
                
    except WebSocketDisconnect:
        print("🔌 Client disconnected")
    except Exception as e:
        print(f"❌ Connection error: {e}")