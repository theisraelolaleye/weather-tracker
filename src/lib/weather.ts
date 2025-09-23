import httpClient from './http';
import {
  CurrentWeatherResponse,
  ForecastResponse,
  ProcessedWeatherData,
  ProcessedForecastItem,
  SearchLocationParams,
} from '@/types';

/**
 * Fetches current weather data for a specific location
 * @param query - City name, state code and country code divided by comma (e.g., "London,uk")
 * @returns Promise with current weather data
 */
export const getCurrentWeather = async (query: string): Promise<CurrentWeatherResponse> => {
  const params: SearchLocationParams = {
    q: query,
    appid: process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY!,
    units: 'metric',
  };

  const response = await httpClient.get<CurrentWeatherResponse>('/weather', { params });
  return response.data;
};

/**
 * Fetches current weather data for specific coordinates
 * @param lat - Latitude
 * @param lon - Longitude
 * @returns Promise with current weather data
 */
export const getCurrentWeatherByCoords = async (
  lat: number,
  lon: number
): Promise<CurrentWeatherResponse> => {
  const params: SearchLocationParams = {
    lat,
    lon,
    appid: process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY!,
    units: 'metric',
  };

  const response = await httpClient.get<CurrentWeatherResponse>('/weather', { params });
  return response.data;
};

/**
 * Fetches 5-day weather forecast for a specific location
 * @param query - City name, state code and country code divided by comma
 * @returns Promise with forecast data
 */
export const getForecast = async (query: string): Promise<ForecastResponse> => {
  const params: SearchLocationParams = {
    q: query,
    appid: process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY!,
    units: 'metric',
  };

  const response = await httpClient.get<ForecastResponse>('/forecast', { params });
  return response.data;
};

/**
 * Fetches 5-day weather forecast for specific coordinates
 * @param lat - Latitude
 * @param lon - Longitude
 * @returns Promise with forecast data
 */
export const getForecastByCoords = async (lat: number, lon: number): Promise<ForecastResponse> => {
  const params: SearchLocationParams = {
    lat,
    lon,
    appid: process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY!,
    units: 'metric',
  };

  const response = await httpClient.get<ForecastResponse>('/forecast', { params });
  return response.data;
};

/**
 * Processes raw weather data into a more usable format for UI components
 * @param weatherData - Raw weather data from OpenWeatherMap API
 * @returns Processed weather data
 */
export const processWeatherData = (weatherData: CurrentWeatherResponse): ProcessedWeatherData => {
  return {
    location: weatherData.name,
    country: weatherData.sys.country,
    temperature: Math.round(weatherData.main.temp),
    feelsLike: Math.round(weatherData.main.feels_like),
    humidity: weatherData.main.humidity,
    pressure: weatherData.main.pressure,
    windSpeed: weatherData.wind.speed,
    windDirection: weatherData.wind.deg,
    description: weatherData.weather[0].description,
    icon: weatherData.weather[0].icon,
    visibility: weatherData.visibility / 1000, // Convert to kilometers
    timestamp: weatherData.dt,
  };
};

/**
 * Processes raw forecast data into a more usable format for UI components
 * @param forecastData - Raw forecast data from OpenWeatherMap API
 * @returns Array of processed forecast items
 */
export const processForecastData = (forecastData: ForecastResponse): ProcessedForecastItem[] => {
  return forecastData.list.map((item) => {
    const date = new Date(item.dt * 1000);

    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      temperature: Math.round(item.main.temp),
      description: item.weather[0].description,
      icon: item.weather[0].icon,
      humidity: item.main.humidity,
      windSpeed: item.wind.speed,
      precipitationProbability: Math.round(item.pop * 100),
    };
  });
};

/**
 * Gets the weather icon URL from OpenWeatherMap
 * @param iconCode - Icon code from weather data
 * @param size - Icon size (2x or 4x, defaults to 2x)
 * @returns Full URL to the weather icon
 */
export const getWeatherIconUrl = (iconCode: string, size: '2x' | '4x' = '2x'): string => {
  return `https://openweathermap.org/img/wn/${iconCode}@${size}.png`;
};

/**
 * Converts wind direction degrees to compass direction
 * @param degrees - Wind direction in degrees
 * @returns Compass direction (N, NE, E, etc.)
 */
export const getWindDirection = (degrees: number): string => {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
};

/**
 * Formats temperature with appropriate unit
 * @param temp - Temperature value
 * @param unit - Temperature unit (C or F)
 * @returns Formatted temperature string
 */
export const formatTemperature = (temp: number, unit: 'C' | 'F' = 'C'): string => {
  return `${Math.round(temp)}°${unit}`;
};