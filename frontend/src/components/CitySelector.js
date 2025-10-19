import React from 'react';
import { MapPin, Check } from 'lucide-react';
import { useTheme } from '../contexts/themeContext';

const CitySelector = ({ selectedCity, onCityChange, cities }) => {
  const { isDark, colors } = useTheme();

  const handleCityChange = (cityId) => {
    onCityChange(cityId);
    // Announce city change to screen readers
    const announcement = document.getElementById('city-announcement');
    if (announcement) {
      const city = cities.find(c => c.id === cityId);
      announcement.textContent = `Selected ${city.name}, showing ${city.route}`;
    }
  };

  const handleKeyDown = (e, cityId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCityChange(cityId);
    }
  };

  return (
    <div 
      className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}
      role="region"
      aria-label="City selection"
    >
      <div className="flex items-center gap-3 mb-4">
        <MapPin className={colors.primary} size={24} aria-hidden="true" />
        <h2 className={`text-xl font-bold ${colors.text}`} id="city-selector-label">
          Select City
        </h2>
      </div>

      <fieldset 
        className="space-y-2"
        aria-labelledby="city-selector-label"
      >
        <legend className="sr-only">Choose a city to view traffic data</legend>
        
        {cities.map((city) => {
          const isSelected = selectedCity === city.id;
          return (
            <button
              key={city.id}
              onClick={() => handleCityChange(city.id)}
              onKeyDown={(e) => handleKeyDown(e, city.id)}
              role="radio"
              aria-checked={isSelected}
              className={`
                w-full flex items-center justify-between p-4 rounded-xl transition-all
                focus:outline-none focus:ring-2 ${colors.focusRing}
                ${isSelected 
                  ? `${colors.primaryBg} text-white shadow-lg transform scale-[1.02]` 
                  : `${isDark ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-700' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}`
                }
              `}
            >
              <div className="flex items-center gap-3">
                <div className={`
                  w-3 h-3 rounded-full border-2 flex items-center justify-center
                  ${isSelected ? 'border-white' : `${isDark ? 'border-slate-500' : 'border-slate-300'}`}
                `}>
                  {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />}
                </div>
                <div className="text-left">
                  <div className="font-semibold">{city.name}</div>
                  <div className={`text-sm ${isSelected ? 'text-white/80' : colors.textMuted}`}>
                    {city.route}
                  </div>
                </div>
              </div>
              {isSelected && (
                <Check size={20} className="text-white" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </fieldset>

      {/* Screen reader announcement for city changes */}
      <div 
        id="city-announcement" 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
      />
    </div>
  );
};

export default CitySelector;