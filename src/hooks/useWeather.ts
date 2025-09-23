import { useQuery, UseQueryResult } from '@tanstack/react-query';
import {
  getCurrentByCity,
  getCurrentByCoords,
  getForecastByCity,
  CurrentWeatherDto,
  ForecastPoint,
} from '@/lib/weatherApi';
import {
  CurrentWeather,
  ForecastDay,
} from '@/types/weather';

// Query keys for react-query
export const weatherKeys = {
  all: ['weather'] as const,
  current: () => [...weatherKeys.all, 'current'] as const,
  currentByCity: (city: string) => [...weatherKeys.current(), 'city', city] as const,
  currentByCoords: (lat: number, lon: number) => [...weatherKeys.current(), 'coords', lat, lon] as const,
  forecast: () => [...weatherKeys.all, 'forecast'] as const,
  forecastByCity: (city: string) => [...weatherKeys.forecast(), 'city', city] as const,
  forecastByCoords: (lat: number, lon: number) => [...weatherKeys.forecast(), 'coords', lat, lon] as const,
};

/**
 * Maps CurrentWeatherDto from API to CurrentWeather for UI
 */
function mapCurrentWeatherDto(dto: CurrentWeatherDto): CurrentWeather {
  return {
    city: dto.location,
    country: dto.country,
    temp: dto.temperature,
    feelsLike: dto.feels_like,
    humidity: dto.humidity,
    windSpeed: dto.wind_speed,
    description: dto.weather_description,
    icon: dto.icon,
    timestamp: dto.timestamp,
  };
}

/**
 * Maps ForecastPoint array to ForecastDay array by aggregating daily data
 */
function mapForecastPoints(points: ForecastPoint[]): ForecastDay[] {
  // Group points by date
  const groupedByDate = points.reduce((acc, point) => {
    const date = point.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(point);
    return acc;
  }, {} as Record<string, ForecastPoint[]>);

  // Convert to ForecastDay array
  return Object.entries(groupedByDate).map(([date, dayPoints]) => {
    const temps = dayPoints.map(p => p.temperature);
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    const avgTemp = Math.round(temps.reduce((sum, temp) => sum + temp, 0) / temps.length);

    return {
      date,
      minTemp,
      maxTemp,
      avgTemp,
      points: dayPoints.map(point => ({
        timestamp: point.timestamp,
        temp: point.temperature,
        min: minTemp, // Daily min for consistency
        max: maxTemp, // Daily max for consistency
        description: point.weather_description,
        icon: point.icon,
      })),
    };
  }).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Hook to fetch current weather data for a city
 * @param city - City name (e.g., "London" or "London,GB") - null to disable
 * @returns React Query result with CurrentWeather data
 */
export function useCurrentWeatherByCity(
  city: string | null
): UseQueryResult<CurrentWeather, Error> {
  return useQuery({
    queryKey: city ? weatherKeys.currentByCity(city) : ['weather', 'current', 'disabled'],
    queryFn: async (): Promise<CurrentWeather> => {
      if (!city) throw new Error('City is required');
      const dto = await getCurrentByCity(city);
      return mapCurrentWeatherDto(dto);
    },
    enabled: !!city?.trim(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime in v5)
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

/**
 * Hook to fetch current weather data for coordinates
 * @param lat - Latitude - null to disable
 * @param lon - Longitude - null to disable  
 * @returns React Query result with CurrentWeather data
 */
export function useCurrentWeatherByCoords(
  lat: number | null,
  lon: number | null
): UseQueryResult<CurrentWeather, Error> {
  return useQuery({
    queryKey: lat !== null && lon !== null
      ? weatherKeys.currentByCoords(lat, lon)
      : ['weather', 'current', 'coords', 'disabled'],
    queryFn: async (): Promise<CurrentWeather> => {
      if (lat === null || lon === null) throw new Error('Coordinates are required');
      const dto = await getCurrentByCoords(lat, lon);
      return mapCurrentWeatherDto(dto);
    },
    enabled: lat !== null && lon !== null,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

/**
 * Hook to fetch 5-day forecast data for a city
 * @param city - City name (e.g., "London" or "London,GB") - null to disable
 * @returns React Query result with ForecastDay array
 */
export function useForecastByCity(
  city: string | null
): UseQueryResult<ForecastDay[], Error> {
  return useQuery({
    queryKey: city ? weatherKeys.forecastByCity(city) : ['weather', 'forecast', 'disabled'],
    queryFn: async (): Promise<ForecastDay[]> => {
      if (!city) throw new Error('City is required');
      const points = await getForecastByCity(city);
      return mapForecastPoints(points);
    },
    enabled: !!city?.trim(),
    staleTime: 30 * 60 * 1000, // 30 minutes (forecast changes less frequently)
    gcTime: 60 * 60 * 1000, // 1 hour
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}
