export interface Country {
  code: string;
  name: string;
  nameTr: string;
}

export const COUNTRIES: Country[] = [
  { code: "TR", name: "Turkey", nameTr: "Türkiye" },
  { code: "US", name: "United States", nameTr: "Amerika Birleşik Devletleri" },
  { code: "GB", name: "United Kingdom", nameTr: "Birleşik Krallık" },
  { code: "DE", name: "Germany", nameTr: "Almanya" },
  { code: "FR", name: "France", nameTr: "Fransa" },
  { code: "IT", name: "Italy", nameTr: "İtalya" },
  { code: "ES", name: "Spain", nameTr: "İspanya" },
  { code: "NL", name: "Netherlands", nameTr: "Hollanda" },
  { code: "CA", name: "Canada", nameTr: "Kanada" },
  { code: "AU", name: "Australia", nameTr: "Avustralya" },
  { code: "JP", name: "Japan", nameTr: "Japonya" },
  { code: "BR", name: "Brazil", nameTr: "Brezilya" },
  { code: "MX", name: "Mexico", nameTr: "Meksika" },
  { code: "IN", name: "India", nameTr: "Hindistan" },
  { code: "CN", name: "China", nameTr: "Çin" },
  { code: "RU", name: "Russia", nameTr: "Rusya" },
  { code: "AR", name: "Argentina", nameTr: "Arjantin" },
  { code: "CL", name: "Chile", nameTr: "Şili" },
  { code: "CO", name: "Colombia", nameTr: "Kolombiya" },
  { code: "PE", name: "Peru", nameTr: "Peru" },
  { code: "VE", name: "Venezuela", nameTr: "Venezuela" },
  { code: "PL", name: "Poland", nameTr: "Polonya" },
  { code: "SE", name: "Sweden", nameTr: "İsveç" },
  { code: "NO", name: "Norway", nameTr: "Norveç" },
  { code: "FI", name: "Finland", nameTr: "Finlandiya" },
  { code: "DK", name: "Denmark", nameTr: "Danimarka" },
  { code: "BE", name: "Belgium", nameTr: "Belçika" },
  { code: "CH", name: "Switzerland", nameTr: "İsviçre" },
  { code: "AT", name: "Austria", nameTr: "Avusturya" },
  { code: "PT", name: "Portugal", nameTr: "Portekiz" },
  { code: "GR", name: "Greece", nameTr: "Yunanistan" },
  { code: "CZ", name: "Czech Republic", nameTr: "Çek Cumhuriyeti" },
  { code: "RO", name: "Romania", nameTr: "Romanya" },
  { code: "HU", name: "Hungary", nameTr: "Macaristan" },
  { code: "BG", name: "Bulgaria", nameTr: "Bulgaristan" },
  { code: "HR", name: "Croatia", nameTr: "Hırvatistan" },
  { code: "RS", name: "Serbia", nameTr: "Sırbistan" },
  { code: "UA", name: "Ukraine", nameTr: "Ukrayna" },
  { code: "ZA", name: "South Africa", nameTr: "Güney Afrika" },
  { code: "EG", name: "Egypt", nameTr: "Mısır" },
  { code: "NG", name: "Nigeria", nameTr: "Nijerya" },
  { code: "KE", name: "Kenya", nameTr: "Kenya" },
  { code: "KR", name: "South Korea", nameTr: "Güney Kore" },
  { code: "TH", name: "Thailand", nameTr: "Tayland" },
  { code: "VN", name: "Vietnam", nameTr: "Vietnam" },
  { code: "PH", name: "Philippines", nameTr: "Filipinler" },
  { code: "ID", name: "Indonesia", nameTr: "Endonezya" },
  { code: "MY", name: "Malaysia", nameTr: "Malezya" },
  { code: "SG", name: "Singapore", nameTr: "Singapur" },
  { code: "NZ", name: "New Zealand", nameTr: "Yeni Zelanda" },
  { code: "IE", name: "Ireland", nameTr: "İrlanda" },
  { code: "IL", name: "Israel", nameTr: "İsrail" },
  { code: "SA", name: "Saudi Arabia", nameTr: "Suudi Arabistan" },
  { code: "AE", name: "United Arab Emirates", nameTr: "Birleşik Arap Emirlikleri" },
  { code: "PK", name: "Pakistan", nameTr: "Pakistan" },
  { code: "BD", name: "Bangladesh", nameTr: "Bangladeş" },
  { code: "LK", name: "Sri Lanka", nameTr: "Sri Lanka" }
];

export function getCountryName(code: string, language: 'en' | 'tr' = 'tr'): string {
  const country = COUNTRIES.find(c => c.code === code);
  if (!country) return code;
  return language === 'tr' ? country.nameTr : country.name;
}

export async function detectCountryFromBrowser(): Promise<string | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async () => {
        // In a real app, you'd use a reverse geocoding service
        // For now, we'll just return null to fallback to manual selection
        resolve(null);
      },
      () => {
        resolve(null);
      }
    );
  });
}
