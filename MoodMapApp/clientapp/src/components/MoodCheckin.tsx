import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MOOD_LABELS } from '../types/mood';
import { Loader2, MapPin } from 'lucide-react';

interface Props {
  onSubmit: (mood: number, tag: string, city?: string, lat?: number, lon?: number) => void;
  isLoading: boolean;
}

export const MoodCheckin: React.FC<Props> = ({ onSubmit, isLoading }) => {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [tag, setTag] = useState('');
  const [location, setLocation] = useState<{city?: string; lat?: number; lon?: number} | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle');
  const { t, i18n } = useTranslation();

  useEffect(() => {
    requestLocation();
  }, []);

  const requestLocation = async () => {
    if (!navigator.geolocation) return;

    setLocationStatus('loading');
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Try to get city name from reverse geocoding
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=${i18n.language}`
          );
          const data = await response.json();
          const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county;
          
          setLocation({ city, lat: latitude, lon: longitude });
          setLocationStatus('granted');
        } catch {
          setLocation({ lat: latitude, lon: longitude });
          setLocationStatus('granted');
        }
      },
      () => {
        setLocationStatus('denied');
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMood) {
      onSubmit(selectedMood, tag, location?.city, location?.lat, location?.lon);
    }
  };

  const getMoodColor = (mood: number) => {
    const colors = {
      1: 'from-red-500 to-red-600',
      2: 'from-orange-500 to-orange-600',
      3: 'from-yellow-500 to-yellow-600',
      4: 'from-green-500 to-green-600',
      5: 'from-emerald-500 to-emerald-600',
    };
    return colors[mood as keyof typeof colors];
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card animate-slide-up">
        <h1 className="text-3xl md:text-4xl font-bold text-center mb-4 text-gray-800 dark:text-white">
          {t('mood.question')}
        </h1>
        
        {/* Location indicator */}
        {locationStatus !== 'idle' && (
          <div className="mb-6 text-center">
            {locationStatus === 'loading' && (
              <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {i18n.language === 'tr' ? 'Konum alınıyor...' : 'Getting location...'}
              </p>
            )}
            {locationStatus === 'granted' && location && (
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center justify-center gap-2">
                <MapPin className="w-4 h-4" />
                {location.city ? `${location.city}` : (i18n.language === 'tr' ? 'Konum alındı' : 'Location captured')}
              </p>
            )}
            {locationStatus === 'denied' && (
              <p className="text-sm text-yellow-600 dark:text-yellow-400 flex items-center justify-center gap-2">
                <MapPin className="w-4 h-4" />
                {i18n.language === 'tr' ? 'Sadece ülke seviyesinde gösterilecek' : 'Will show at country level only'}
              </p>
            )}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
            {Object.entries(MOOD_LABELS).map(([value, label]) => {
              const moodValue = parseInt(value);
              const isSelected = selectedMood === moodValue;
              const moodText = i18n.language === 'tr' ? label.text : label.textEn;
              
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSelectedMood(moodValue)}
                  disabled={isLoading}
                  className={`
                    relative flex flex-col items-center justify-center p-4 md:p-6 
                    rounded-2xl border-3 transition-all duration-300
                    ${isSelected 
                      ? `bg-gradient-to-br ${getMoodColor(moodValue)} text-white scale-105 shadow-2xl border-transparent` 
                      : 'bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 text-gray-700 dark:text-gray-200 hover:scale-105 shadow-lg'
                    }
                    disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                  `}
                >
                  <span className="text-4xl md:text-5xl mb-2 transition-transform duration-300">
                    {label.emoji}
                  </span>
                  <span className={`text-sm md:text-base font-semibold ${isSelected ? 'text-white' : ''}`}>
                    {moodText}
                  </span>
                  
                  {isSelected && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <input
              type="text"
              placeholder={t('mood.tagPlaceholder')}
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              maxLength={40}
              disabled={isLoading}
              className="input-field text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
            />
            <p className="text-sm text-gray-500 dark:text-gray-400 text-right">
              {tag.length}/40
            </p>
          </div>

          <button
            type="submit"
            disabled={!selectedMood || isLoading}
            className="btn-primary w-full relative overflow-hidden group"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{i18n.language === 'tr' ? 'Gönderiliyor...' : 'Submitting...'}</span>
              </span>
            ) : (
              <span className="relative z-10">{t('mood.submit')}</span>
            )}
            
            {!isLoading && (
              <div className="absolute inset-0 bg-gradient-to-r from-primary-700 to-primary-800 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
