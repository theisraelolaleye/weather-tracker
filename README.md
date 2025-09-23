# WeatherTracker

A modern, responsive weather tracking application built with Next.js 14, TypeScript, and Tailwind CSS. Get current weather conditions and 5-day forecasts for any location worldwide.

## Features

- 🌤️ Current weather conditions with detailed metrics
- 📊 5-day weather forecast
- 📍 Geolocation support for current location weather
- 🔍 City search functionality
- 📱 Responsive design for mobile and desktop
- ⚡ Fast data fetching with React Query caching
- 🎨 Clean, modern UI with Tailwind CSS
- 🛡️ TypeScript for type safety
- 🌐 OpenWeatherMap API integration

## Prerequisites

- Node.js 18+
- OpenWeatherMap API key (free at [openweathermap.org](https://openweathermap.org/api))

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd weather-tracker
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_OPENWEATHER_API_KEY=your_api_key_here
NEXT_PUBLIC_OPENWEATHER_BASE_URL=https://api.openweathermap.org/data/2.5
```

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable                           | Description                 | Required | Default                                   |
| ---------------------------------- | --------------------------- | -------- | ----------------------------------------- |
| `NEXT_PUBLIC_OPENWEATHER_API_KEY`  | Your OpenWeatherMap API key | Yes      | -                                         |
| `NEXT_PUBLIC_OPENWEATHER_BASE_URL` | OpenWeatherMap API base URL | No       | `https://api.openweathermap.org/data/2.5` |

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # Reusable UI components
│   ├── WeatherCard.tsx    # Current weather display
│   ├── ForecastCard.tsx   # Forecast display
│   ├── SearchBar.tsx      # Location search
│   ├── LoadingSpinner.tsx # Loading states
│   ├── ErrorMessage.tsx   # Error handling
│   └── index.ts           # Component exports
├── hooks/                 # Custom React hooks
│   └── useWeather.ts      # Weather data hooks
├── lib/                   # Utility libraries
│   ├── http.ts            # Axios configuration
│   └── weather.ts         # Weather API functions
└── types/                 # TypeScript type definitions
    ├── weather.ts         # Weather data types
    ├── common.ts          # Common types
    └── index.ts           # Type exports
```

## Technologies Used

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety and better development experience
- **Tailwind CSS** - Utility-first CSS framework
- **React Query** - Server state management and caching
- **Axios** - HTTP client for API requests
- **Next/Image** - Optimized image loading

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```
