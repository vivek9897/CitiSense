import React from 'react';
import { TrendingUp, TrendingDown, Minus, Eye, Database, AlertTriangle } from 'lucide-react';

const TfLComparison = ({ visualData, tflData }) => {
  const difference = visualData.congestion_percentage - tflData.severity_percentage;
  const absDiff = Math.abs(difference);
  
  const getTrend = () => {
    if (absDiff < 5) {
      return { 
        Icon: Minus, 
        color: 'text-slate-400',
        bgGradient: 'from-slate-500/20 to-gray-500/20',
        borderColor: 'border-slate-500/30',
        label: 'Similar',
        description: 'Data sources align well'
      };
    }
    if (difference > 0) {
      return { 
        Icon: TrendingUp, 
        color: 'text-red-400',
        bgGradient: 'from-red-500/20 to-pink-500/20',
        borderColor: 'border-red-500/30',
        label: 'Higher',
        description: 'Visual detects more congestion'
      };
    }
    return { 
      Icon: TrendingDown, 
      color: 'text-green-400',
      bgGradient: 'from-green-500/20 to-emerald-500/20',
      borderColor: 'border-green-500/30',
      label: 'Lower',
      description: 'Visual detects less congestion'
    };
  };

  const trend = getTrend();
  const TrendIcon = trend.Icon;

  return (
    <div className="backdrop-blur-xl bg-gradient-to-br from-indigo-500/10 to-blue-500/10 rounded-3xl p-6 border border-white/20 shadow-2xl">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <Database className="text-indigo-400" size={24} strokeWidth={2.5} />
        Data Source Comparison
      </h3>
      
      {/* Comparison Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Visual Analysis */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl p-5 border border-purple-500/30 hover:scale-105 transition-transform duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/20 rounded-full blur-2xl group-hover:bg-purple-500/30 transition-all duration-500"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <Eye size={18} className="text-purple-400" />
              <p className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                Visual Analysis
              </p>
            </div>
            <p className="text-5xl font-black text-purple-400 drop-shadow-2xl mb-2">
              {visualData.congestion_percentage}
              <span className="text-2xl text-purple-300/50">%</span>
            </p>
            <p className="text-xs text-white/60 font-semibold">
              Based on map colors
            </p>
          </div>
        </div>
        
        {/* TfL API */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-5 border border-blue-500/30 hover:scale-105 transition-transform duration-300 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/20 rounded-full blur-2xl group-hover:bg-blue-500/30 transition-all duration-500"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <Database size={18} className="text-blue-400" />
              <p className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                TfL API Data
              </p>
            </div>
            <p className="text-5xl font-black text-blue-400 drop-shadow-2xl mb-2">
              {tflData.severity_percentage}
              <span className="text-2xl text-blue-300/50">%</span>
            </p>
            <p className="text-xs text-white/60 font-semibold">
              Official severity
            </p>
          </div>
        </div>
      </div>
      
      {/* Difference Indicator */}
      <div className={`backdrop-blur-xl bg-gradient-to-br ${trend.bgGradient} rounded-2xl p-5 border ${trend.borderColor} mb-5`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`${trend.color} backdrop-blur-md bg-white/10 rounded-xl p-3`}>
              <TrendIcon size={28} strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-sm text-white/60 font-semibold">Variance Analysis</p>
              <p className="text-xl font-bold text-white">
                Visual is {absDiff.toFixed(1)}% {trend.label}
              </p>
              <p className="text-xs text-white/50 mt-1">
                {trend.description}
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <div className={`text-4xl font-black ${trend.color} drop-shadow-2xl`}>
              {difference > 0 ? '+' : ''}{difference.toFixed(1)}
              <span className="text-xl text-white/50">%</span>
            </div>
            <p className="text-xs text-white/50 font-semibold mt-1">Difference</p>
          </div>
        </div>
      </div>
      
      {/* Additional Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <div className="backdrop-blur-md bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-purple-400" />
            <p className="text-xs text-white/60 font-semibold">Visual Incidents</p>
          </div>
          <p className="text-3xl font-black text-purple-400 drop-shadow-lg">
            {visualData.incidents_detected}
          </p>
        </div>
        <div className="backdrop-blur-md bg-white/5 rounded-xl p-4 border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-blue-400" />
            <p className="text-xs text-white/60 font-semibold">TfL Disruptions</p>
          </div>
          <p className="text-3xl font-black text-blue-400 drop-shadow-lg">
            {tflData.disruptions_count}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TfLComparison;