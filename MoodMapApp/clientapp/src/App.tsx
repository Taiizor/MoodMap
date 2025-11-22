import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MoodCheckin } from './components/MoodCheckin';
import { StatsView } from './components/StatsView';
import { WorldMap } from './components/WorldMap';
import { CountryPicker } from './components/CountryPicker';
import { moodService } from './services/moodService';
import { detectCountryFromBrowser } from './utils/countries';
import type { CheckinResponse } from './types/mood';
import { useTheme } from './contexts/ThemeContext';
import { Sun, Moon, Globe } from 'lucide-react';

type View = 'country-picker' | 'checkin' | 'stats' | 'map';

function App() {
  const [view, setView] = useState<View>('country-picker');
  const [userId, setUserId] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statsData, setStatsData] = useState<CheckinResponse | null>(null);
  
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    const storedUserId = localStorage.getItem('moodmap_userId');
    const storedCountry = localStorage.getItem('moodmap_country');
    const lastCheckin = localStorage.getItem('moodmap_lastCheckin');

    if (storedUserId) {
      setUserId(storedUserId);
    }

    // Check if user is on cooldown
    if (lastCheckin) {
      const timeSinceLastCheckin = Date.now() - parseInt(lastCheckin);
      const cooldownPeriod = 60 * 60 * 1000; // 1 hour in milliseconds
      
      if (timeSinceLastCheckin < cooldownPeriod && storedCountry) {
        // User is on cooldown, show them the map view instead
        setCountryCode(storedCountry);
        setView('map');
        return;
      }
    }

    if (storedCountry) {
      setCountryCode(storedCountry);
      setView('checkin');
    } else {
      const detectedCountry = await detectCountryFromBrowser();
      if (detectedCountry) {
        setCountryCode(detectedCountry);
        localStorage.setItem('moodmap_country', detectedCountry);
        setView('checkin');
      } else {
        setView('country-picker');
      }
    }
  };

  const handleCountrySelect = (code: string) => {
    setCountryCode(code);
    localStorage.setItem('moodmap_country', code);
    setView('checkin');
  };

  const handleMoodSubmit = async (mood: number, tag: string, city?: string, lat?: number, lon?: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await moodService.submitCheckin({
        userId: userId || undefined,
        mood,
        countryCode,
        city,
        latitude: lat,
        longitude: lon,
        tag: tag || undefined
      });

      if (!userId) {
        setUserId(response.userId);
        localStorage.setItem('moodmap_userId', response.userId);
      }

      // Store last check-in time to prevent going back
      localStorage.setItem('moodmap_lastCheckin', Date.now().toString());

      setStatsData(response);
      setView('stats');
    } catch (err: any) {
      const errorMessage = err.response?.data || err.message || 'An error occurred';
      setError(errorMessage);
      
      if (errorMessage.includes('wait')) {
        // Store the last check-in time even on error to prevent refresh exploit
        localStorage.setItem('moodmap_lastCheckin', Date.now().toString());
        
        try {
          const globalStats = await moodService.getGlobalStats('today');
          const countryStats = await moodService.getCountryStats(countryCode, 'today');
          setStatsData({
            userId: userId || '',
            message: errorMessage,
            globalStats,
            countryStats
          });
          setView('stats');
        } catch {
          // Stay on checkin with error
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'tr' ? 'en' : 'tr';
    i18n.changeLanguage(newLang);
    localStorage.setItem('moodmap_language', newLang);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-800 dark:to-primary-900 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-4xl">🗺️</div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">
                  {t('app.title')}
                </h1>
                <p className="text-primary-100 text-sm hidden md:block">
                  {t('app.tagline')}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all duration-200 backdrop-blur-sm"
                title={i18n.language === 'tr' ? 'Switch to English' : 'Türkçe\'ye geç'}
              >
                <Globe className="w-4 h-4" />
                <span className="font-semibold text-sm md:text-base">
                  {i18n.language === 'tr' ? 'EN' : 'TR'}
                </span>
              </button>
              
              <button
                onClick={toggleTheme}
                className="p-2 md:p-2.5 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all duration-200 backdrop-blur-sm"
                title={theme === 'light' ? t('theme.dark') : t('theme.light')}
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Error Message */}
      {error && (
        <div className="container mx-auto px-4 mt-4">
          <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-6 py-4 rounded-xl animate-fade-in">
            <p className="font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 animate-fade-in">
        {view === 'country-picker' && (
          <CountryPicker onSelect={handleCountrySelect} />
        )}

        {view === 'checkin' && (
          <MoodCheckin
            onSubmit={handleMoodSubmit}
            isLoading={isLoading}
          />
        )}

        {view === 'stats' && statsData && (
          <StatsView
            globalStats={statsData.globalStats}
            countryStats={statsData.countryStats}
            onShowMap={() => setView('map')}
          />
        )}

        {view === 'map' && (
          <WorldMap onBack={() => setView('stats')} />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 bg-gray-900 dark:bg-black text-white">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">
            Mood Map - {t('app.tagline')}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
