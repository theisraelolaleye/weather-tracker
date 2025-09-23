'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WeatherCard, ForecastCard, ErrorMessage } from '@/components';
import { useCurrentWeatherByCity, useForecastByCity } from '@/hooks/useWeather';
import { useFavorites } from '@/hooks/useFavorites';
import { Heart, HeartOff, ArrowLeft } from 'lucide-react';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 2,
    },
  },
});

/**
 * City weather details page component
 * Displays current weather and forecast for a specific city
 */
const CityPageContent: React.FC = () => {
  const params = useParams();
  const router = useRouter();
  const cityParam = params?.city as string;
  const city = cityParam ? decodeURIComponent(cityParam) : '';

  // Weather data hooks
  const {
    data: currentWeather,
    isLoading: currentLoading,
    error: currentError,
  } = useCurrentWeatherByCity(city);

  const {
    data: forecastData,
    isLoading: forecastLoading,
    error: forecastError,
  } = useForecastByCity(city);

  // Favorites management
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const isCurrentlyFavorite = isFavorite(city);

  const handleFavoriteToggle = () => {
    if (isCurrentlyFavorite) {
      removeFavorite(city);
    } else {
      addFavorite(city);
    }
  };

  const handleBackClick = () => {
    router.back();
  };

  // Loading skeleton component
  const WeatherSkeleton = () => (
    <div className="bg-white rounded-xl shadow-lg p-6 max-w-md mx-auto animate-pulse">
      <div className="text-center mb-6">
        <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
      </div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="w-20 h-20 bg-gray-200 rounded"></div>
          <div className="ml-4">
            <div className="h-12 bg-gray-200 rounded w-20 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-24"></div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-gray-50 rounded-lg p-3">
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-6 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );

  const ForecastSkeleton = () => (
    <div className="bg-white rounded-xl shadow-lg p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-200 rounded"></div>
              <div>
                <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
            <div className="text-right">
              <div className="h-6 bg-gray-200 rounded w-12 mb-1"></div>
              <div className="h-3 bg-gray-200 rounded w-16"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (!city) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-purple-600 flex items-center justify-center p-4">
        <ErrorMessage error={new Error('Invalid city parameter')} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-purple-600 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header with back button and favorites */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleBackClick}
            className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg px-4 py-2 text-white transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>

          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-white capitalize">
              {city}
            </h1>
            <button
              onClick={handleFavoriteToggle}
              className={`p-2 rounded-full transition-colors ${isCurrentlyFavorite
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-white/20 hover:bg-white/30 text-white'
                }`}
              title={isCurrentlyFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              {isCurrentlyFavorite ? <Heart size={20} fill="currentColor" /> : <HeartOff size={20} />}
            </button>
          </div>
        </div>

        {/* Current Weather Section */}
        <div className="mb-8">
          {currentLoading ? (
            <WeatherSkeleton />
          ) : currentError ? (
            <ErrorMessage
              error={new Error(`Failed to load current weather for ${city}. Please try again.`)}
              className="max-w-md mx-auto"
            />
          ) : currentWeather ? (
            <WeatherCard weatherData={currentWeather} />
          ) : null}
        </div>

        {/* Forecast Section */}
        <div className="mb-8">
          {forecastLoading ? (
            <ForecastSkeleton />
          ) : forecastError ? (
            <ErrorMessage
              error={new Error(`Failed to load forecast for ${city}. Please try again.`)}
              className="max-w-2xl mx-auto"
            />
          ) : forecastData ? (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">5-Day Forecast</h2>
              <ForecastCard forecastItems={forecastData} />
            </div>
          ) : null}
        </div>

        {/* Additional Info Section */}
        {currentWeather && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
            <h3 className="text-lg font-semibold mb-4">Weather Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="opacity-80">Feels like:</span>
                <span className="font-medium">{Math.round(currentWeather.feelsLike)}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-80">Humidity:</span>
                <span className="font-medium">{currentWeather.humidity}%</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-80">Wind Speed:</span>
                <span className="font-medium">{currentWeather.windSpeed.toFixed(1)} m/s</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-80">Location:</span>
                <span className="font-medium">{currentWeather.city}, {currentWeather.country}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-80">Last Updated:</span>
                <span className="font-medium">
                  {new Date(currentWeather.timestamp * 1000).toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * City page with React Query provider
 */
export default function CityPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <CityPageContent />
    </QueryClientProvider>
  );
}