import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { moodService } from '../services/moodService';
import type { MapData } from '../types/mood';
import { MOOD_LABELS } from '../types/mood';
import { getCountryName } from '../utils/countries';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import 'leaflet/dist/leaflet.css';

const COUNTRY_COORDS: Record<string, [number, number]> = {
  TR: [39.0, 35.0], US: [37.0, -95.0], GB: [52.5, -1.5], DE: [51.0, 10.0],
  FR: [46.0, 2.0], IT: [42.8, 12.8], ES: [40.0, -4.0], NL: [52.3, 5.5],
  CA: [56.0, -106.0], AU: [-25.0, 133.0], JP: [36.0, 138.0], BR: [-10.0, -55.0],
  MX: [23.0, -102.0], IN: [20.0, 77.0], CN: [35.0, 105.0], RU: [60.0, 100.0],
  AR: [-34.0, -64.0], PL: [52.0, 19.0], SE: [62.0, 15.0], NO: [60.5, 8.5],
  FI: [64.0, 26.0], DK: [56.0, 10.0], BE: [50.5, 4.5], CH: [47.0, 8.0],
  AT: [47.5, 14.5], PT: [39.5, -8.0], GR: [39.0, 22.0], ZA: [-29.0, 24.0],
  EG: [26.0, 30.0], KR: [37.5, 127.5], TH: [15.0, 100.0], VN: [16.0, 107.8],
  SG: [1.3, 103.8], NZ: [-41.0, 174.0], IE: [53.0, -8.0], SA: [24.0, 45.0],
  AE: [24.0, 54.0]
};

interface Props {
  onBack: () => void;
}

export const WorldMap: React.FC<Props> = ({ onBack }) => {
  const [mapData, setMapData] = useState<MapData[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();

  useEffect(() => {
    loadMapData();
  }, []);

  const loadMapData = async () => {
    try {
      const data = await moodService.getMapData('today');
      setMapData(data);
    } catch (error) {
      console.error('Error loading map data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMoodColor = (averageMood: number): string => {
    if (averageMood >= 4.5) return '#10B981';
    if (averageMood >= 3.5) return '#84CC16';
    if (averageMood >= 2.5) return '#EAB308';
    if (averageMood >= 1.5) return '#F97316';
    return '#EF4444';
  };

  const getMarkerSize = (count: number): number => {
    return Math.min(Math.max(count * 2, 10), 50);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="card animate-slide-up">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={onBack}
            className="btn-secondary flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('map.back')}
          </button>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white">{t('map.title')}</h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-96">
            <Loader2 className="w-12 h-12 animate-spin text-primary-600" />
          </div>
        ) : (
          <>
            <div className="rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 shadow-lg mb-6">
              <MapContainer
                center={[20, 0]}
                zoom={2}
                style={{ height: '600px', width: '100%' }}
                className="z-0"
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />

                {mapData.map((data, index) => {
                  // If the data has precise coordinates, use them
                  const coords: [number, number] = data.latitude && data.longitude 
                    ? [data.latitude, data.longitude]
                    : COUNTRY_COORDS[data.countryCode] || [0, 0];
                  
                  if (coords[0] === 0 && coords[1] === 0) return null;

                  return (
                    <CircleMarker
                      key={`${data.countryCode}-${index}`}
                      center={coords}
                      radius={getMarkerSize(data.totalCount)}
                      pathOptions={{
                        fillColor: getMoodColor(data.averageMood),
                        color: theme === 'dark' ? '#fff' : '#333',
                        weight: 2,
                        opacity: 0.8,
                        fillOpacity: 0.7
                      }}
                    >
                      <Popup>
                        <div className="p-2">
                          <h4 className="font-bold text-lg mb-2">
                            {data.city || getCountryName(data.countryCode, i18n.language as 'tr' | 'en')}
                          </h4>
                          {data.city && (
                            <p className="text-xs text-gray-500 mb-1">
                              {getCountryName(data.countryCode, i18n.language as 'tr' | 'en')}
                            </p>
                          )}
                          <p className="text-sm mb-1">
                            <strong>{t('map.average')}:</strong> {data.averageMood.toFixed(2)}
                          </p>
                          <p className="text-sm mb-2">
                            <strong>{t('map.total')}:</strong> {data.totalCount} {t('map.submissions')}
                          </p>
                          <div className="space-y-1">
                            {Object.entries(data.distribution).map(([mood, count]) => (
                              <div key={mood} className="flex items-center gap-2 text-sm">
                                <span>{MOOD_LABELS[parseInt(mood) as keyof typeof MOOD_LABELS].emoji}</span>
                                <span>{count}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}
              </MapContainer>
            </div>

            <div className="card bg-gray-50 dark:bg-gray-700/50">
              <h4 className="font-bold text-lg mb-4 text-gray-800 dark:text-white">
                {t('map.legendTitle')}
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { range: '1.0-1.5', color: '#EF4444', label: t('map.veryBad') },
                  { range: '1.5-2.5', color: '#F97316', label: t('map.bad') },
                  { range: '2.5-3.5', color: '#EAB308', label: t('map.okay') },
                  { range: '3.5-4.5', color: '#84CC16', label: t('map.good') },
                  { range: '4.5+', color: '#10B981', label: t('map.amazing') }
                ].map((item) => (
                  <div key={item.range} className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-full border-2 border-gray-800 dark:border-white flex-shrink-0"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {item.range} {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
