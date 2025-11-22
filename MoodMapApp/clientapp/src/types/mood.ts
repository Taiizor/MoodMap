export interface CheckinRequest {
  userId?: string;
  mood: number;
  countryCode: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  tag?: string;
}

export interface GlobalStats {
  averageMood: number;
  totalCount: number;
  distribution: Record<number, number>;
}

export interface CountryStats {
  countryCode: string;
  averageMood: number;
  totalCount: number;
  distribution: Record<number, number>;
}

export interface CheckinResponse {
  userId: string;
  message: string;
  globalStats: GlobalStats;
  countryStats: CountryStats;
}

export interface MapData {
  countryCode: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  averageMood: number;
  totalCount: number;
  distribution: Record<number, number>;
}

export const MOOD_LABELS = {
  1: { emoji: "😡", text: "Çok kötü", textEn: "Very bad" },
  2: { emoji: "😕", text: "Kötü", textEn: "Bad" },
  3: { emoji: "😐", text: "İdare eder", textEn: "Okay" },
  4: { emoji: "🙂", text: "İyi", textEn: "Good" },
  5: { emoji: "🤩", text: "Harika", textEn: "Amazing" }
};
