import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, AlertTriangle, TrendingUp, ShieldCheck, Zap, BarChart3 } from 'lucide-react';

function App() {
  const [data, setData] = useState(() => {
    // Seed initial data to avoid a flat line on startup
    const initialData = [];
    const basePrice = 164000;
    const now = Date.now() / 1000;
    for (let i = 49; i >= 0; i--) {
      initialData.push({
        time: new Date((now - i * 0.5) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        price: basePrice + Math.random() * 200 - 100,
        price_usd: 5200 + Math.random() * 5 - 2.5,
        rawTime: now - i * 0.5
      });
    }
    return initialData;
  });
  const [isAnomaly, setIsAnomaly] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [wsUrl, setWsUrl] = useState('ws://localhost:8000/ws'); // Default to local
  const [currency, setCurrency] = useState('INR');

  useEffect(() => {
    let socket;
    let reconnectTimer;

    const connect = () => {
      // Try to detect if we're on local or production
      const url = window.location.hostname === 'localhost' 
        ? 'ws://localhost:8000/ws' 
        : 'wss://market-watch-hy1h.onrender.com/ws';
      
      socket = new WebSocket(url);

      socket.onopen = () => {
        console.log("✅ WebSocket Connected to", url);
        setConnectionStatus('connected');
      };

      socket.onclose = () => {
        console.log("❌ WebSocket Disconnected");
        setConnectionStatus('disconnected');
        // Try to reconnect after 3 seconds
        reconnectTimer = setTimeout(connect, 3000);
      };

      socket.onerror = (err) => {
        console.error("WebSocket Error:", err);
        socket.close();
      }

      socket.onmessage = (event) => {
        try {
          const marketData = JSON.parse(event.data);
          if (marketData.currency) setCurrency(marketData.currency);

          setData(prevData => {
            // Anomaly Detection Logic (Simple Frontend Check)
            if (prevData.length > 0) {
              const lastPrice = prevData[prevData.length - 1].price;
              const diff = Math.abs(marketData.price - lastPrice);
              // Flag if price moves more than 0.2% in one update
              if (diff > (lastPrice * 0.002)) {
                setIsAnomaly(true);
                setTimeout(() => setIsAnomaly(false), 2000);
              }
            }

            const newData = [...prevData, {
              time: new Date(marketData.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              price: marketData.price,
              price_usd: marketData.price_usd,
              rawTime: marketData.timestamp
            }].slice(-50); // Keep last 50 points for smoother graph

            return newData;
          });
        } catch (e) {
          console.error("Error parsing message:", e);
        }
      };
    };

    connect();

    return () => {
      if (socket) socket.close();
      clearTimeout(reconnectTimer);
    };
  }, []);

  const currentPrice = data.length > 0 ? data[data.length - 1].price : 0;
  const currentPriceUSD = data.length > 0 ? data[data.length - 1].price_usd : 0;
  const previousPrice = data.length > 1 ? data[data.length - 2].price : currentPrice;
  const priceChange = currentPrice - previousPrice;
  // Calculate High/Low stats
  const maxPrice = data.length > 0 ? Math.max(...data.map(d => d.price)) : 0;
  const minPrice = data.length > 0 ? Math.min(...data.map(d => d.price)) : 0;
  const volume = data.length * 15; // Mock volume

  const isPositive = priceChange >= 0;
  const chartColor = isPositive ? '#22c55e' : '#ef4444'; // Green or Red

  const formatPrice = (val) => {
    return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans selection:bg-blue-500/30 overflow-x-hidden flex flex-col">

      {/* Ticker Tape */}
      <div className="w-full bg-slate-900/80 border-b border-slate-800 backdrop-blur-sm overflow-hidden whitespace-nowrap py-2 sticky top-0 z-50">
        <div className="animate-marquee inline-block">
          <span className="mx-4 text-sm text-slate-400 font-bold">🔴 LIVE MARKET DATA</span>
          <span className="mx-4 text-sm text-green-400 font-mono">NIFTY 50 ▲ 22,150.00</span>
          <span className="mx-4 text-sm text-red-400 font-mono">SENSEX ▼ 73,050.20</span>
          <span className="mx-4 text-sm text-blue-400 font-mono">GOLD (MCX) ▲ {currentPrice ? `₹${currentPrice.toFixed(0)}` : '---'}</span>
          <span className="mx-4 text-sm text-yellow-400 font-mono">USD/INR ▲ 84.50</span>
          <span className="mx-4 text-sm text-slate-400 font-bold"> | BREAKING: GOLD HITS NEW 52-WEEK HIGH | </span>
          {/* Duplicate for seamless loop */}
          <span className="mx-4 text-sm text-slate-400 font-bold">🔴 LIVE MARKET DATA</span>
          <span className="mx-4 text-sm text-green-400 font-mono">NIFTY 50 ▲ 22,150.00</span>
          <span className="mx-4 text-sm text-red-400 font-mono">SENSEX ▼ 73,050.20</span>
          <span className="mx-4 text-sm text-blue-400 font-mono">GOLD (MCX) ▲ {currentPrice ? `₹${currentPrice.toFixed(0)}` : '---'}</span>
        </div>
      </div>

      {/* Background Gradients - Dynamic based on trend */}
      <div className="fixed inset-0 z-0 pointer-events-none transition-colors duration-1000">
        <div className={`absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[120px] transition-colors duration-1000 ${isPositive ? 'bg-green-500/10' : 'bg-red-500/10'}`} />
        <div className={`absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[120px] transition-colors duration-1000 ${isPositive ? 'bg-blue-500/10' : 'bg-orange-500/10'}`} />
      </div>

      <div className="relative z-10 container mx-auto p-4 md:p-8 max-w-7xl flex-grow">

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 md:mb-10 border-b border-slate-800/50 pb-6">
          <div>
            <h1 className="text-3xl md:text-5xl font-bold flex items-center gap-3 text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-400 tracking-tight">
              <Activity className={isPositive ? "text-green-500" : "text-red-500"} size={40} />
              Market<span className="font-light text-slate-100">Watch</span>
            </h1>
            <p className="text-slate-400 mt-2 text-sm md:text-lg font-light tracking-wide">Professional Real-time Analytics Dashboard</p>
          </div>

          <div className={`px-4 py-2 rounded-full border backdrop-blur-md flex items-center gap-2 transition-all duration-300 ${connectionStatus === 'connected'
            ? 'border-green-500/30 bg-green-500/10 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.2)]'
            : 'border-red-500/30 bg-red-500/10 text-red-400 animate-pulse'
            }`}>
            <ShieldCheck size={18} />
            <span className="text-xs font-bold uppercase tracking-widest">{connectionStatus}</span>
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 md:gap-6">

          {/* Stats Column */}
          <div className="lg:col-span-1 space-y-4 md:space-y-6 order-2 lg:order-1">

            {/* Price Card */}
            <div className={`bg-slate-900/50 backdrop-blur-xl p-6 rounded-3xl border transition-all duration-500 shadow-xl group ${isPositive ? 'border-green-500/20 hover:border-green-500/40' : 'border-red-500/20 hover:border-red-500/40'}`}>
              <div className="flex justify-between items-start mb-4">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Gold Price (MCX)</p>
                <div className={`p-2 rounded-lg transition-colors duration-300 ${isPositive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {isPositive ? <TrendingUp size={20} /> : <TrendingUp size={20} className="rotate-180" />}
                </div>
              </div>
              <p className={`text-2xl md:text-3xl font-mono font-bold tracking-tighter transition-colors duration-300 ${isPositive ? 'text-green-50 text-shadow-green' : 'text-shadow-red text-red-50'}`}>
                {data.length > 0 ? formatPrice(currentPrice) : '---'}
              </p>
              <div className="mt-4 flex items-center gap-2 text-sm">
                <span className={`${isPositive ? 'text-green-400' : 'text-red-400'} font-medium`}>
                  {priceChange > 0 ? '+' : ''}{priceChange.toFixed(0)}
                </span>
                <span className="text-slate-500">since last update</span>
              </div>
            </div>

            {/* Daily Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/80">
                <p className="text-slate-500 text-xs uppercase font-bold mb-1">Day High</p>
                <p className="text-lg font-mono text-green-400">{formatPrice(maxPrice)}</p>
              </div>
              <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/80">
                <p className="text-slate-500 text-xs uppercase font-bold mb-1">Day Low</p>
                <p className="text-lg font-mono text-red-400">{formatPrice(minPrice)}</p>
              </div>
            </div>

            {/* Status Card */}
            <div className={`p-6 rounded-3xl border backdrop-blur-xl transition-all duration-500 shadow-xl ${isAnomaly
              ? 'bg-red-500/10 border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.2)]'
              : 'bg-slate-900/50 border-slate-800'
              }`}>
              <div className="flex justify-between items-start">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">System Status</p>
                {isAnomaly ? <AlertTriangle className="text-red-500 animate-bounce" /> : <Zap className="text-blue-500" />}
              </div>
              <p className={`text-xl md:text-2xl font-bold mt-4 ${isAnomaly ? 'text-red-500' : 'text-white'}`}>
                {isAnomaly ? 'ANOMALY DETECTED' : 'SYSTEM OPTIMAL'}
              </p>
              <div className="w-full bg-slate-800 h-1.5 mt-4 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-300 ${isAnomaly ? 'bg-red-500 w-full' : 'bg-blue-500 w-[95%]'}`} />
              </div>
            </div>

            {/* Info stats */}
            <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <BarChart3 className="text-slate-500" size={16} />
                <span className="text-slate-400 text-sm">Volume</span>
              </div>
              <div className="text-2xl font-semibold text-slate-200">{volume}</div>
            </div>

          </div>

          {/* Graph Column */}
          <div className="lg:col-span-3 bg-slate-900/50 backdrop-blur-md p-4 md:p-6 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden order-1 lg:order-2 min-h-[400px] flex flex-col">
            <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r opacity-50 transition-colors duration-1000 ${isPositive ? 'from-green-500 via-emerald-500 to-green-500' : 'from-red-500 via-orange-500 to-red-500'}`} />

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-8">
              <h3 className="text-lg md:text-xl font-semibold text-white flex items-center gap-2">
                <Activity size={20} className={isPositive ? "text-green-400" : "text-red-400"} />
                Live Market Stream
              </h3>
              <div className="flex gap-2 items-center self-end sm:self-auto">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Live</span>
              </div>
            </div>

            <div className="h-[300px] md:h-[450px] w-full flex-grow">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartColor} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="time"
                    stroke="#64748b"
                    fontSize={10}
                    tickMargin={10}
                    tickFormatter={(val) => val}
                    minTickGap={20}
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    stroke="#64748b"
                    fontSize={10}
                    tickFormatter={(val) => `₹${val}`}
                    width={50}
                    tickMargin={5}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: `1px solid ${chartColor}33`, 
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)'
                    }}
                    itemStyle={{ color: chartColor }}
                    labelStyle={{ color: '#94a3b8', marginBottom: '0.5rem' }}
                    formatter={(val) => [formatPrice(val), 'Price']}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke={chartColor}
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorPrice)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
