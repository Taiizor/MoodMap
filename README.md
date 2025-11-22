# 🗺️ Mood Map

Mood Map is a casual, globally accessible web game where users share their current mood with a single tap and see the emotional "weather" of the world on a map and in charts.

## Screenshots

### Country Selection
![Country Picker](https://github.com/user-attachments/assets/82502949-c469-4804-80b4-ecce047f9d78)

### Mood Check-in
![Mood Check-in](https://github.com/user-attachments/assets/0b7e4bcb-473f-40ce-b7a7-0b73d7a631d8)

### Statistics View
![Stats View](https://github.com/user-attachments/assets/dcc7b46f-e08b-4d8d-b1f6-0c46469080dd)

### World Map
![World Map](https://github.com/user-attachments/assets/66eaa01b-c715-4653-8133-dc272d78dda5)

## Features

- **Simple Mood Check-in**: Users answer "Şu an nasılsın?" (How are you feeling?) with a single emoji selection (5-point scale)
- **Global & Country Statistics**: View aggregated mood data for the whole world and specific countries
- **Interactive World Map**: Leaflet-based map showing country-level mood visualization with color-coded markers
- **Rate Limiting**: Cooldown system prevents spam (1 check-in per hour per user)
- **Bilingual Support**: Available in Turkish and English
- **Country Detection**: Three-tier system (CF-IPCountry → Browser Geolocation → Manual Picker)
- **Data Visualization**: Charts showing mood distribution using Recharts

## Tech Stack

### Backend
- **ASP.NET Core 10.0** - Web API framework
- **Entity Framework Core** - ORM with SQLite database
- **SQLite** - Lightweight database for storing mood check-ins

### Frontend
- **React 18** with **TypeScript**
- **Vite** - Build tool and dev server
- **Leaflet** & **React-Leaflet** - Interactive maps
- **Recharts** - Data visualization
- **Axios** - HTTP client

## Getting Started

### Prerequisites
- .NET 10.0 SDK
- Node.js 20.x or higher
- npm 10.x or higher

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Taiizor/MoodMap.git
cd MoodMap
```

2. Install backend dependencies:
```bash
cd MoodMapApp
dotnet restore
```

3. Install frontend dependencies:
```bash
cd clientapp
npm install
```

### Running the Application

1. Start the backend (from MoodMapApp directory):
```bash
dotnet run
```
The API will be available at `http://localhost:5000`

2. In a new terminal, start the frontend (from MoodMapApp/clientapp directory):
```bash
npm run dev
```
The frontend will be available at `http://localhost:5173`

3. Open your browser and navigate to `http://localhost:5173`

## Project Structure

```
MoodMap/
├── MoodMapApp/                 # Backend ASP.NET Core project
│   ├── Controllers/           # API controllers
│   │   ├── CheckinsController.cs
│   │   └── StatsController.cs
│   ├── Models/               # Data models
│   │   ├── User.cs
│   │   └── MoodCheckin.cs
│   ├── Data/                 # Database context
│   │   └── MoodMapDbContext.cs
│   ├── DTOs/                 # Data transfer objects
│   │   └── MoodDtos.cs
│   ├── clientapp/           # Frontend React application
│   │   ├── src/
│   │   │   ├── components/  # React components
│   │   │   ├── services/    # API services
│   │   │   ├── types/       # TypeScript types
│   │   │   └── utils/       # Utility functions
│   │   └── package.json
│   └── Program.cs           # Application entry point
└── README.md
```

## API Endpoints

### POST /api/checkins
Submit a new mood check-in.

**Request Body:**
```json
{
  "userId": "optional-guid",
  "mood": 5,
  "countryCode": "TR",
  "tag": "optional-tag"
}
```

### GET /api/stats/global?range=today|7d|30d
Get global mood statistics.

### GET /api/stats/country/{code}?range=today|7d|30d
Get country-specific mood statistics.

### GET /api/stats/map?range=today
Get map data with country-level aggregations.

## Mood Scale

1. 😡 **Çok kötü** / Very bad
2. 😕 **Kötü** / Bad
3. 😐 **İdare eder** / Okay
4. 🙂 **İyi** / Good
5. 🤩 **Harika** / Amazing

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Acknowledgments

- Map tiles by [OpenStreetMap](https://www.openstreetmap.org/)
- Icons from emoji sets
- Built with ❤️ for sharing moods globally