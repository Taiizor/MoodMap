import axios from 'axios';
import type { CheckinRequest, CheckinResponse, GlobalStats, CountryStats, MapData } from '../types/mood';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const moodService = {
  async submitCheckin(request: CheckinRequest): Promise<CheckinResponse> {
    const response = await axios.post<CheckinResponse>(`${API_BASE_URL}/checkins`, request);
    return response.data;
  },

  async getGlobalStats(range: string = 'today'): Promise<GlobalStats> {
    const response = await axios.get<GlobalStats>(`${API_BASE_URL}/stats/global`, {
      params: { range }
    });
    return response.data;
  },

  async getCountryStats(countryCode: string, range: string = 'today'): Promise<CountryStats> {
    const response = await axios.get<CountryStats>(`${API_BASE_URL}/stats/country/${countryCode}`, {
      params: { range }
    });
    return response.data;
  },

  async getMapData(range: string = 'today'): Promise<MapData[]> {
    const response = await axios.get<MapData[]>(`${API_BASE_URL}/stats/map`, {
      params: { range }
    });
    return response.data;
  }
};
