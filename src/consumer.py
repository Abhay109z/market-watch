import json
from kafka import KafkaConsumer
import numpy as np

# 1. Setup the Consumer
consumer = KafkaConsumer(
    'market_data',
    bootstrap_servers=['localhost:9092'],
    auto_offset_reset='latest',
    group_id='market-watch-group',
    value_deserializer=lambda x: json.loads(x.decode('utf-8'))
)

# A simple window to calculate moving average and standard deviation
# In a full project, this is where you load your MLflow model!
price_window = []

print("🚀 Inference Engine Started. Waiting for live data...")

for message in consumer:
    data = message.value
    current_price = data['price']
    price_window.append(current_price)
    
    # Keep only the last 50 prices for real-time statistics
    if len(price_window) > 50:
        price_window.pop(0)
    
    # Anomaly Detection Logic (Z-Score)
    if len(price_window) > 10:
        mean = np.mean(price_window)
        std = np.std(price_window)
        
        # Calculate Z-Score: How many standard deviations is this price away from the mean?
        z_score = abs(current_price - mean) / std if std > 0 else 0
        
        status = "NORMAL"
        if z_score > 3:
            status = "🚨 ANOMALY DETECTED!"
        
        print(f"[{data['timestamp']}] Price: ${current_price:.2f} | Z-Score: {z_score:.2f} | Status: {status}")