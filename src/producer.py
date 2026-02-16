import yfinance as yf
import time
import json
from kafka import KafkaProducer

# Initialize Kafka Producer
producer = None
try:
    producer = KafkaProducer(
        bootstrap_servers=['localhost:9092'],
        value_serializer=lambda v: json.dumps(v).encode('utf-8')
    )
    print("Connected to Kafka successfully!")
except Exception as e:
    print(f"⚠️ Kafka not available: {e} (Running in Local/Global Variable Mode)")

# Global variable to store latest data for API access (bypassing Kafka if needed)
latest_data = None

def start_production_loop():
    global latest_data
    print("Starting Gold Price Stream... (Press Ctrl+C to stop)")
    while True:
        try:
            # GC=F is Gold Futures
            gold = yf.Ticker("GC=F")
            data = gold.history(period="1d")
            
            if not data.empty:
                price_usd = round(data['Close'].iloc[-1], 2)
            else:
                # Fallback for weekends/closed markets
                price_usd = 2400.00 
            
            # Convert to INR (approx rate)
            price_inr = round(price_usd * 84.50, 2)

            payload = {
                "symbol": "GOLD",
                "price": price_inr,
                "timestamp": time.time(),
                "currency": "INR"
            }
            
            # Update global variable (The "Handshake" component for API)
            latest_data = payload

            # Send to Kafka if available
            if producer:
                producer.send('market_data', payload)
                print(f"✅ Sent to Kafka: ₹{price_inr}")
            else:
                print(f"🔄 Updated Global State: ₹{price_inr}")
            
        except Exception as e:
            print(f"Error: {e}")
            
        time.sleep(10) # Fetch every 10 seconds

if __name__ == "__main__":
    start_production_loop()
