from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json
import asyncio
import threading
import time

# Import shared state and producer loop
# Assuming running from root as: python -m src.dashboard_api OR uvicorn src.dashboard_api:app
try:
    from . import producer as producer_module
except (ImportError, ValueError):
    try:
        import src.producer as producer_module
    except ImportError:
        import producer as producer_module

app = FastAPI()

# Enable CORS for your Vercel URL
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://market-watch-523o.vercel.app", "http://localhost:5173"], # Add Vercel URL and Localhost
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    # Start the producer in the background so it fetches data while the API runs
    print("🚀 Cloud Producer Starting...")
    threading.Thread(target=producer_module.start_production_loop, daemon=True).start()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("🚀 Dashboard Connected")
    
    try:
        while True:
            # Check if we have real data from the producer
            if producer_module.latest_data:
                payload = producer_module.latest_data
                # print(f"🔮 [DATA] Sending Real Data: {payload}")
                await websocket.send_json(payload)
            else:
                # Send a "waiting" or "initial" packet if no data yet
                await websocket.send_json({"symbol": "GOLD", "price": 0, "status": "waiting", "timestamp": time.time()})
                
            await asyncio.sleep(0.5) # Send updates every 500ms to match producer speed
                
    except WebSocketDisconnect:
        print("🔌 Client disconnected")
    except Exception as e:
        print(f"❌ Connection error: {e}")