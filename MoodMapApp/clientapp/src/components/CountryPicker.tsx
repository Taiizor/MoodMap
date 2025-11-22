import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { COUNTRIES } from '../utils/countries';
import { Search } from 'lucide-react';

interface Props {
  onSelect: (countryCode: string) => void;
}

export const CountryPicker: React.FC<Props> = ({ onSelect }) => {
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const { t, i18n } = useTranslation();

  const filteredCountries = COUNTRIES.filter(country => {
    const searchLower = search.toLowerCase();
    const name = i18n.language === 'tr' ? country.nameTr : country.name;
    return name.toLowerCase().includes(searchLower) || 
           country.code.toLowerCase().includes(searchLower);
  });

  const handleConfirm = () => {
    if (selectedCountry) {
      onSelect(selectedCountry);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card animate-slide-up">
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-800 dark:text-white">
          {t('country.title')}
        </h2>
        
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder={t('country.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-12 text-gray-800 dark:text-gray-200"
          />
        </div>

        <div className="max-h-96 overflow-y-auto border-2 border-gray-200 dark:border-gray-700 rounded-xl mb-4 custom-scrollbar">
          {filteredCountries.map(country => (
            <button
              key={country.code}
              onClick={() => setSelectedCountry(country.code)}
              className={`
                w-full px-4 py-3 text-left transition-all duration-200 border-b border-gray-100 dark:border-gray-700 last:border-b-0
                ${selectedCountry === country.code 
                  ? 'bg-primary-50 dark:bg-primary-900/30 border-l-4 border-l-primary-600' 
                  : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl font-bold text-primary-600 dark:text-primary-400 w-12">
                  {country.code}
                </span>
                <span className="flex-1 font-medium text-gray-700 dark:text-gray-200">
                  {i18n.language === 'tr' ? country.nameTr : country.name}
                </span>
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={handleConfirm}
          disabled={!selectedCountry}
          className="btn-primary w-full"
        >
          {t('country.continue')}
        </button>
      </div>
    </div>
  );
};
