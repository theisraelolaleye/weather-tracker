import React from 'react';
import Image from 'next/image';
import { ForecastDay } from '@/types/weather';

// Utility function for weather icons
const getWeatherIconUrl = (iconCode: string, size: '2x' | '4x' = '2x'): string => {
  return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
};

// Utility function to format temperature
const formatTemperature = (temp: number, unit: 'C' | 'F' = 'C'): string => {
  return `${Math.round(temp)}°${unit}`;
};

interface ForecastCardProps {
  forecastItems: ForecastDay[];
  className?: string;
}

/**
 * Forecast card component that displays 5-day weather forecast
 * Shows data in a responsive grid layout
 */
export const ForecastCard: React.FC<ForecastCardProps> = ({ forecastItems, className = '' }) => {
  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
      <h3 className="text-xl font-bold text-gray-800 mb-4">5-Day Forecast</h3>

      <div className="space-y-4">
        {forecastItems.slice(0, 5).map((day) => {
          // Get a representative forecast point (prefer noon or the middle one)
          const representativePoint = day.points.find(point => {
            const hour = new Date(point.timestamp * 1000).getHours();
            return hour >= 11 && hour <= 13; // Around noon
          }) || day.points[Math.floor(day.points.length / 2)];

          const formattedDate = new Date(day.date).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
          });

          return (
            <div key={day.date} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Image
                  src={getWeatherIconUrl(representativePoint.icon, '2x')}
                  alt={representativePoint.description}
                  width={40}
                  height={40}
                  className="w-10 h-10"
                />
                <div>
                  <div className="font-semibold text-gray-800">{formattedDate}</div>
                  <div className="text-sm text-gray-600 capitalize">
                    {representativePoint.description}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-bold text-gray-800 text-lg">
                  {formatTemperature(day.maxTemp)}
                </div>
                <div className="text-sm text-gray-600">
                  L: {formatTemperature(day.minTemp)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};