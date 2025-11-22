import React from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { GlobalStats, CountryStats } from '../types/mood';
import { MOOD_LABELS } from '../types/mood';
import { Map, TrendingUp } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface Props {
  globalStats: GlobalStats | null;
  countryStats: CountryStats | null;
  onShowMap: () => void;
}

export const StatsView: React.FC<Props> = ({ globalStats, countryStats, onShowMap }) => {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();

  const prepareChartData = (distribution: Record<number, number>) => {
    return Object.entries(MOOD_LABELS).map(([value, label]) => ({
      mood: label.emoji,
      count: distribution[parseInt(value)] || 0,
      name: i18n.language === 'tr' ? label.text : label.textEn
    }));
  };

  // Theme-aware colors
  const chartColors = {
    text: theme === 'dark' ? '#e5e7eb' : '#374151',
    grid: theme === 'dark' ? '#374151' : '#e5e7eb',
    background: theme === 'dark' ? '#1f2937' : '#ffffff',
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-2 rounded-lg shadow-lg">
          <p className="text-gray-800 dark:text-gray-200 font-semibold">{payload[0].payload.mood}</p>
          <p className="text-gray-600 dark:text-gray-400">{payload[0].value} {t('stats.submissions')}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="card bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800 animate-scale-in">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-green-700 dark:text-green-400 mb-2">
            {t('stats.thankyou')}
          </h2>
          <p className="text-green-600 dark:text-green-300">{t('stats.saved')}</p>
        </div>
      </div>

      {globalStats && (
        <div className="card animate-slide-up">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{t('stats.global')}</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/30 dark:to-primary-800/30 p-4 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{t('stats.average')}</p>
              <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                {globalStats.averageMood.toFixed(2)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 p-4 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{t('stats.total')}</p>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                {globalStats.totalCount}
              </p>
            </div>
          </div>
          
          {globalStats.totalCount > 0 && (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={prepareChartData(globalStats.distribution)}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis dataKey="mood" stroke={chartColors.text} />
                <YAxis stroke={chartColors.text} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: chartColors.text }} />
                <Bar dataKey="count" fill={theme === 'dark' ? '#818cf8' : '#6b75f2'} name={t('stats.submissions')} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {countryStats && (
        <div className="card animate-slide-up">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
            {t('stats.country')} ({countryStats.countryCode})
          </h3>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 p-4 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{t('stats.average')}</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {countryStats.averageMood.toFixed(2)}
              </p>
            </div>
            <div className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-900/30 dark:to-teal-800/30 p-4 rounded-xl">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{t('stats.total')}</p>
              <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">
                {countryStats.totalCount}
              </p>
            </div>
          </div>
          
          {countryStats.totalCount > 0 && (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={prepareChartData(countryStats.distribution)}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis dataKey="mood" stroke={chartColors.text} />
                <YAxis stroke={chartColors.text} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: chartColors.text }} />
                <Bar dataKey="count" fill={theme === 'dark' ? '#60a5fa' : '#2196F3'} name={t('stats.submissions')} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      <button onClick={onShowMap} className="btn-primary w-full flex items-center justify-center gap-2">
        <Map className="w-5 h-5" />
        {t('stats.viewMap')}
      </button>
    </div>
  );
};
