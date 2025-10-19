import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp } from 'lucide-react';

const TrafficChart = ({ data }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  };

  const chartData = data.map(item => ({
    time: formatTime(item.timestamp),
    congestion: item.congestion_percentage,
    delay: item.avg_delay_minutes
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="backdrop-blur-xl bg-slate-900/90 border border-purple-500/30 rounded-2xl p-4 shadow-2xl">
          <p className="text-purple-200 text-sm font-semibold mb-2">{payload[0].payload.time}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              ></div>
              <span className="text-white/80">{entry.name}:</span>
              <span className="font-bold text-white">{entry.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="backdrop-blur-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-3xl p-6 border border-white/20 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="text-purple-400" size={28} />
            Traffic Trends
          </h3>
          <p className="text-purple-300 text-sm mt-1">Last 24 Hours Analysis</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-r from-red-500 to-pink-500"></div>
            <span className="text-white/70 text-sm">Congestion</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-r from-orange-500 to-yellow-500"></div>
            <span className="text-white/70 text-sm">Delay</span>
          </div>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="congestionGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="delayGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          
          <XAxis 
            dataKey="time" 
            stroke="rgba(255,255,255,0.5)"
            style={{ fontSize: '12px', fill: 'rgba(255,255,255,0.7)' }}
            tick={{ fill: 'rgba(255,255,255,0.7)' }}
          />
          
          <YAxis 
            stroke="rgba(255,255,255,0.5)"
            style={{ fontSize: '12px' }}
            tick={{ fill: 'rgba(255,255,255,0.7)' }}
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          <Area
            type="monotone"
            dataKey="congestion"
            stroke="#ef4444"
            strokeWidth={3}
            fill="url(#congestionGradient)"
            name="Congestion %"
          />
          
          <Area
            type="monotone"
            dataKey="delay"
            stroke="#f59e0b"
            strokeWidth={3}
            fill="url(#delayGradient)"
            name="Delay (min)"
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Current Stats */}
      <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10">
        <div className="backdrop-blur-md bg-red-500/10 rounded-2xl p-4 border border-red-500/20">
          <p className="text-4xl font-black text-red-400 drop-shadow-lg">
            {chartData[chartData.length - 1].congestion}%
          </p>
          <p className="text-sm text-red-300/70 mt-1 font-semibold">Current Congestion</p>
        </div>
        <div className="backdrop-blur-md bg-orange-500/10 rounded-2xl p-4 border border-orange-500/20">
          <p className="text-4xl font-black text-orange-400 drop-shadow-lg">
            {chartData[chartData.length - 1].delay}
            <span className="text-xl text-orange-300/50 ml-1">min</span>
          </p>
          <p className="text-sm text-orange-300/70 mt-1 font-semibold">Current Delay</p>
        </div>
      </div>
    </div>
  );
};

export default TrafficChart;