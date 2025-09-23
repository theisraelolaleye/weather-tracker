import React from 'react';
import Image from 'next/image';
import { CurrentWeather } from '@/types/weather';

// Utility functions for weather display
const getWeatherIconUrl = (iconCode: string, size: '2x' | '4x' = '2x'): string => {
  return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
};

const formatTemperature = (temp: number, unit: 'C' | 'F' = 'C'): string => {
  return `${Math.round(temp)}°${unit}`;
};

interface WeatherCardProps {
  weatherData: CurrentWeather;
  className?: string;
}

/**
 * Weather card component that displays current weather information
 * with clean, responsive design using Tailwind CSS
 */
export const WeatherCard: React.FC<WeatherCardProps> = ({ weatherData, className = '' }) => {
  const iconUrl = getWeatherIconUrl(weatherData.icon, '4x');

  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 max-w-md mx-auto ${className}`}>
      {/* Location and time */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {weatherData.city}, {weatherData.country}
        </h2>
        <p className="text-gray-600 text-sm">
          {new Date(weatherData.timestamp * 1000).toLocaleString()}
        </p>
      </div>

      {/* Main weather display */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Image
            src={iconUrl}
            alt={weatherData.description}
            width={80}
            height={80}
            className="w-20 h-20"
          />
          <div className="ml-4">
            <div className="text-4xl font-bold text-gray-800">
              {formatTemperature(weatherData.temp)}
            </div>
            <div className="text-gray-600 capitalize">
              {weatherData.description}
            </div>
          </div>
        </div>
      </div>

      {/* Weather details grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-gray-600 text-sm">Feels like</div>
          <div className="font-semibold text-gray-800">
            {formatTemperature(weatherData.feelsLike)}
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-gray-600 text-sm">Humidity</div>
          <div className="font-semibold text-gray-800">
            {weatherData.humidity}%
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-gray-600 text-sm">Wind</div>
          <div className="font-semibold text-gray-800">
            {weatherData.windSpeed.toFixed(1)} m/s
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-gray-600 text-sm">Updated</div>
          <div className="font-semibold text-gray-800">
            {new Date(weatherData.timestamp * 1000).toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
};