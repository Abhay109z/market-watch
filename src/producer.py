import yfinance as yf
import time
import json
from kafka import KafkaProducer

# Initialize Kafka Producer
try:
    producer = KafkaProducer(
        bootstrap_servers=['localhost:9092'],
        value_serializer=lambda v: json.dumps(v).encode('utf-8')
    )
    print("Connected to Kafka successfully!")
except Exception as e:
    print(f"Could not connect to Kafka: {e}")
    exit(1)

def stream_gold_prices():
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
            
            producer.send('market_data', payload)
            print(f"✅ Sent: ₹{price_inr} ({payload['timestamp']})")
            
        except Exception as e:
            print(f"Error: {e}")
            
        time.sleep(10) # Testing every 10 seconds

if __name__ == "__main__":
    stream_gold_prices()
