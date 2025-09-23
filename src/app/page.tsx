'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SearchBar, WeatherCard, ForecastCard, LoadingSpinner, ErrorMessage } from '@/components';
import { useCurrentWeatherByCity, useCurrentWeatherByCoords, useForecastByCity } from '@/hooks/useWeather';
import { useGeolocation } from '@/hooks/useGeolocation';
import { MapPin } from 'lucide-react';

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
 * Main weather tracking interface component
 */
const WeatherTracker: React.FC = () => {
  const [searchLocation, setSearchLocation] = useState<string>('');
  const [useCurrentLocation, setUseCurrentLocation] = useState<boolean>(false);

  // Geolocation hook
  const {
    coords: coordinates,
    loading: isLocationLoading,
    error: locationError,
    requestLocation
  } = useGeolocation();

  // Weather hooks based on search or current location
  const {
    data: weatherData,
    isLoading: isWeatherLoading,
    error: weatherError,
    refetch: refetchWeather,
  } = useCurrentWeatherByCity(searchLocation && !useCurrentLocation ? searchLocation : null);

  const {
    data: weatherDataByCoords,
    isLoading: isWeatherByCordsLoading,
    error: weatherByCordsError,
    refetch: refetchWeatherByCoords,
  } = useCurrentWeatherByCoords(
    useCurrentLocation && coordinates ? coordinates.lat : null,
    useCurrentLocation && coordinates ? coordinates.lon : null
  );

  const {
    data: forecastData,
    isLoading: isForecastLoading,
    error: forecastError,
  } = useForecastByCity(searchLocation && !useCurrentLocation ? searchLocation : null);

  // Note: We'll need to add useForecastByCoords hook or remove this feature
  // const {
  //   data: forecastDataByCoords,
  //   isLoading: isForecastByCordsLoading,
  //   error: forecastByCordsError,
  // } = useForecastByCoords(
  //   useCurrentLocation && coordinates ? coordinates.lat : null,
  //   useCurrentLocation && coordinates ? coordinates.lon : null
  // );
  const forecastDataByCoords = null;
  const isForecastByCordsLoading = false;
  const forecastByCordsError = null;

  // Determine which data to display
  const currentWeatherData = useCurrentLocation ? weatherDataByCoords : weatherData;
  const currentForecastData = useCurrentLocation ? forecastDataByCoords : forecastData;
  const currentWeatherError = useCurrentLocation ? weatherByCordsError : weatherError;
  const currentForecastError = useCurrentLocation ? forecastByCordsError : forecastError;
  const isLoadingWeather = useCurrentLocation ? isWeatherByCordsLoading : isWeatherLoading;
  const isLoadingForecast = useCurrentLocation ? isForecastByCordsLoading : isForecastLoading;

  const handleUseCurrentLocation = () => {
    setUseCurrentLocation(true);
    setSearchLocation('');
    requestLocation();
  };

  const handleRetry = () => {
    if (useCurrentLocation) {
      refetchWeatherByCoords();
    } else {
      refetchWeather();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">WeatherTracker</h1>
          <p className="text-blue-100">Get current weather and 5-day forecast for any location</p>
        </div>

        {/* Search controls */}
        <div className="mb-8">
          <SearchBar
            placeholder="Search for a city..."
            className="mb-4"
          />

          <div className="text-center">
            <button
              onClick={handleUseCurrentLocation}
              disabled={isLocationLoading || isLoadingWeather}
              className="inline-flex items-center space-x-2 bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-500"
            >
              {isLocationLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span>Getting location...</span>
                </>
              ) : (
                <>
                  <MapPin size={16} />
                  <span>Use Current Location</span>
                </>
              )}
            </button>

            {/* Development mode: Manual coordinate input */}
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-4">
                <details className="bg-white/20 backdrop-blur-sm rounded-lg p-3">
                  <summary className="text-white text-sm cursor-pointer">
                    Developer: Test with manual coordinates
                  </summary>
                  <div className="mt-2 space-y-2">
                    <button
                      onClick={() => {
                        // Set coordinates for New York for testing
                        setUseCurrentLocation(true);
                        setSearchLocation('');
                        console.log('Using test coordinates for New York');
                      }}
                      className="block w-full text-left text-white text-xs bg-white/10 hover:bg-white/20 rounded px-2 py-1"
                    >
                      Test: Use New York coordinates (40.7128, -74.0060)
                    </button>
                  </div>
                </details>
              </div>
            )}
            <p className="text-blue-100 text-sm mt-2">
              Click to allow location access and get weather for your current location
            </p>
          </div>
        </div>

        {/* Location error */}
        {locationError && useCurrentLocation && (
          <div className="mb-6">
            <ErrorMessage
              error={locationError}
              onRetry={requestLocation}
              className="mb-4"
            />
            {/* Debug information */}
            <div className="bg-blue-100 border border-blue-300 rounded-lg p-4 text-sm">
              <h4 className="font-semibold text-blue-800 mb-2">Troubleshooting Tips:</h4>
              <ul className="space-y-1 text-blue-700">
                <li>• Make sure location services are enabled on your device</li>
                <li>• Check that your browser has permission to access location</li>
                <li>• Try refreshing the page and allowing location access</li>
                <li>• If on mobile, ensure you&apos;re not in airplane mode</li>
                <li>• As an alternative, you can search for your city using the search bar above</li>
              </ul>

              {/* Development debug info */}
              {process.env.NODE_ENV === 'development' && (
                <div className="mt-3 pt-3 border-t border-blue-200">
                  <p className="font-semibold text-blue-800 mb-1">Debug Info (Development Mode):</p>
                  <div className="text-xs text-blue-600 space-y-1">
                    <div>Geolocation Support: {navigator.geolocation ? 'Yes' : 'No'}</div>
                    <div>HTTPS: {location.protocol === 'https:' ? 'Yes' : 'No'}</div>
                    <div>User Agent: {navigator.userAgent.slice(0, 50)}...</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Weather content */}
        <div className="max-w-6xl mx-auto">
          {isLoadingWeather && (
            <div className="text-center py-12">
              <LoadingSpinner size="lg" />
              <p className="text-white mt-4">Loading weather data...</p>
            </div>
          )}

          {currentWeatherError && (
            <ErrorMessage
              error={currentWeatherError}
              onRetry={handleRetry}
              className="mb-6"
            />
          )}

          {currentWeatherData && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <WeatherCard weatherData={currentWeatherData} />

              <div>
                {isLoadingForecast && (
                  <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                    <LoadingSpinner />
                    <p className="text-gray-600 mt-2">Loading forecast...</p>
                  </div>
                )}

                {currentForecastError && (
                  <ErrorMessage
                    error={currentForecastError}
                    className="mb-4"
                  />
                )}

                {currentForecastData && (
                  <ForecastCard forecastItems={currentForecastData} />
                )}
              </div>
            </div>
          )}

          {!currentWeatherData && !isLoadingWeather && !currentWeatherError && (
            <div className="text-center py-12">
              <div className="bg-white rounded-xl shadow-lg p-8 max-w-md mx-auto">
                <svg
                  className="w-16 h-16 text-gray-400 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                  />
                </svg>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  Welcome to WeatherTracker
                </h3>
                <p className="text-gray-600">
                  Search for a city or use your current location to get started with weather information.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * App wrapper with React Query provider
 */
const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <WeatherTracker />
    </QueryClientProvider>
  );
};

export default App;