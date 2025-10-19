import React from 'react';
import { Palette, AlertCircle, CheckCircle, Info } from 'lucide-react';

const ColorAnalysis = ({ colorData }) => {
  const { red_pixels, orange_pixels, green_pixels, total_analyzed } = colorData;
  
  const redPercent = (red_pixels / total_analyzed * 100).toFixed(1);
  const orangePercent = (orange_pixels / total_analyzed * 100).toFixed(1);
  const greenPercent = (green_pixels / total_analyzed * 100).toFixed(1);

  const getAssessment = () => {
    if (redPercent > 40) return {
      status: 'Heavy Congestion',
      icon: AlertCircle,
      color: 'text-red-400',
      bgColor: 'from-red-500/20 to-pink-500/20',
      borderColor: 'border-red-500/30'
    };
    if (orangePercent > 40) return {
      status: 'Moderate Congestion',
      icon: Info,
      color: 'text-orange-400',
      bgColor: 'from-orange-500/20 to-yellow-500/20',
      borderColor: 'border-orange-500/30'
    };
    return {
      status: 'Light Traffic',
      icon: CheckCircle,
      color: 'text-green-400',
      bgColor: 'from-green-500/20 to-emerald-500/20',
      borderColor: 'border-green-500/30'
    };
  };

  const assessment = getAssessment();
  const AssessmentIcon = assessment.icon;

  return (
    <div className="backdrop-blur-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-3xl p-6 border border-white/20 shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-3">
          <Palette className="text-white" size={24} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Visual Analysis</h3>
          <p className="text-purple-300 text-sm">
            {total_analyzed.toLocaleString()} pixels scanned
          </p>
        </div>
      </div>
      
      {/* Color Bars */}
      <div className="space-y-5">
        {/* Red Traffic */}
        <div className="group">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-red-500 to-pink-500 shadow-lg"></div>
              <span className="text-white font-semibold">Heavy Traffic</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-red-400 drop-shadow-lg">{redPercent}%</span>
              <span className="text-xs text-white/50 font-mono">{red_pixels.toLocaleString()}</span>
            </div>
          </div>
          <div className="relative h-4 backdrop-blur-md bg-white/10 rounded-full overflow-hidden border border-white/20">
            <div 
              className="h-full bg-gradient-to-r from-red-500 to-pink-500 rounded-full transition-all duration-1000 ease-out shadow-lg group-hover:shadow-red-500/50"
              style={{ width: `${redPercent}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent animate-pulse"></div>
            </div>
          </div>
        </div>
        
        {/* Orange Traffic */}
        <div className="group">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-orange-500 to-yellow-500 shadow-lg"></div>
              <span className="text-white font-semibold">Moderate Traffic</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-orange-400 drop-shadow-lg">{orangePercent}%</span>
              <span className="text-xs text-white/50 font-mono">{orange_pixels.toLocaleString()}</span>
            </div>
          </div>
          <div className="relative h-4 backdrop-blur-md bg-white/10 rounded-full overflow-hidden border border-white/20">
            <div 
              className="h-full bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full transition-all duration-1000 ease-out shadow-lg group-hover:shadow-orange-500/50"
              style={{ width: `${orangePercent}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent animate-pulse"></div>
            </div>
          </div>
        </div>
        
        {/* Green Traffic */}
        <div className="group">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 shadow-lg"></div>
              <span className="text-white font-semibold">Light Traffic</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-green-400 drop-shadow-lg">{greenPercent}%</span>
              <span className="text-xs text-white/50 font-mono">{green_pixels.toLocaleString()}</span>
            </div>
          </div>
          <div className="relative h-4 backdrop-blur-md bg-white/10 rounded-full overflow-hidden border border-white/20">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-1000 ease-out shadow-lg group-hover:shadow-green-500/50"
              style={{ width: `${greenPercent}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Overall Assessment */}
      <div className={`mt-6 backdrop-blur-xl bg-gradient-to-br ${assessment.bgColor} rounded-2xl p-4 border ${assessment.borderColor}`}>
        <div className="flex items-center gap-3">
          <AssessmentIcon className={`${assessment.color} animate-pulse`} size={28} strokeWidth={2.5} />
          <div>
            <p className="text-xs text-white/60 font-semibold uppercase tracking-wider">Overall Status</p>
            <p className={`text-2xl font-black ${assessment.color} drop-shadow-lg`}>
              {assessment.status}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorAnalysis;