import { api } from './http';

// Internal DTOs for weather data - mapped to UI requirements
export interface CurrentWeatherDto {
  temperature: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  weather_main: string;
  weather_description: string;
  icon: string;
  timestamp: number;
  location: string;
  country: string;
}

export interface ForecastPoint {
  date: string; // ISO date string (YYYY-MM-DD)
  temperature: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  weather_main: string;
  weather_description: string;
  icon: string;
  timestamp: number;
}

// Raw API response types (minimal for mapping)
interface OpenWeatherCurrentResponse {
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
  dt: number;
  name: string;
  sys: {
    country: string;
  };
}

interface OpenWeatherForecastItem {
  dt: number;
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
  dt_txt: string;
}

interface OpenWeatherForecastResponse {
  list: OpenWeatherForecastItem[];
}

/**
 * Maps OpenWeatherMap current weather response to our internal DTO
 */
function mapCurrentWeather(response: OpenWeatherCurrentResponse): CurrentWeatherDto {
  return {
    temperature: Math.round(response.main.temp),
    feels_like: Math.round(response.main.feels_like),
    humidity: response.main.humidity,
    wind_speed: Math.round(response.wind.speed * 10) / 10, // Round to 1 decimal
    weather_main: response.weather[0].main,
    weather_description: response.weather[0].description,
    icon: response.weather[0].icon,
    timestamp: response.dt,
    location: response.name,
    country: response.sys.country,
  };
}

/**
 * Maps OpenWeatherMap forecast response to our internal DTO array
 * Returns raw 3-hour forecast points - UI can aggregate daily if needed
 */
function mapForecast(response: OpenWeatherForecastResponse): ForecastPoint[] {
  return response.list.map((item) => ({
    date: item.dt_txt.split(' ')[0], // Extract YYYY-MM-DD from "YYYY-MM-DD HH:mm:ss"
    temperature: Math.round(item.main.temp),
    feels_like: Math.round(item.main.feels_like),
    humidity: item.main.humidity,
    wind_speed: Math.round(item.wind.speed * 10) / 10, // Round to 1 decimal
    weather_main: item.weather[0].main,
    weather_description: item.weather[0].description,
    icon: item.weather[0].icon,
    timestamp: item.dt,
  }));
}

/**
 * Handles API errors and throws consistent Error messages
 */
function handleApiError(error: unknown, operation: string): never {
  // Type guard for axios error
  if (error && typeof error === 'object' && 'response' in error) {
    const axiosError = error as { response?: { status?: number; data?: { message?: string } } };
    const status = axiosError.response?.status;
    const message = axiosError.response?.data?.message || 'Unknown API error';

    switch (status) {
      case 401:
        throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
      case 404:
        throw new Error('Location not found. Please check the city name and try again.');
      case 429:
        throw new Error('API rate limit exceeded. Please try again later.');
      case 500:
      case 502:
      case 503:
      case 504:
        throw new Error('Weather service is temporarily unavailable. Please try again later.');
      default:
        throw new Error(`Failed to ${operation}: ${message}`);
    }
  } else if (error && typeof error === 'object' && 'request' in error) {
    // Network error - no response received
    throw new Error('Network error. Please check your internet connection and try again.');
  } else {
    // Other error (likely configuration)
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to ${operation}: ${message}`);
  }
}

/**
 * Get current weather for a city
 * @param city - City name (e.g., "London" or "London,GB")
 * @returns Current weather data mapped to UI requirements
 */
export async function getCurrentByCity(city: string): Promise<CurrentWeatherDto> {
  try {
    const response = await api.get<OpenWeatherCurrentResponse>('/weather', {
      params: { q: city }
    });
    return mapCurrentWeather(response.data);
  } catch (error) {
    handleApiError(error, 'get current weather by city');
  }
}

/**
 * Get current weather for coordinates
 * @param lat - Latitude
 * @param lon - Longitude
 * @returns Current weather data mapped to UI requirements
 */
export async function getCurrentByCoords(lat: number, lon: number): Promise<CurrentWeatherDto> {
  try {
    const response = await api.get<OpenWeatherCurrentResponse>('/weather', {
      params: { lat, lon }
    });
    return mapCurrentWeather(response.data);
  } catch (error) {
    handleApiError(error, 'get current weather by coordinates');
  }
}

/**
 * Get 5-day forecast for a city (3-hour intervals)
 * @param city - City name (e.g., "London" or "London,GB")
 * @returns Array of forecast points at 3-hour intervals
 */
export async function getForecastByCity(city: string): Promise<ForecastPoint[]> {
  try {
    const response = await api.get<OpenWeatherForecastResponse>('/forecast', {
      params: { q: city }
    });
    return mapForecast(response.data);
  } catch (error) {
    handleApiError(error, 'get forecast by city');
  }
}

/**
 * Get 5-day forecast for coordinates (3-hour intervals)
 * @param lat - Latitude
 * @param lon - Longitude
 * @returns Array of forecast points at 3-hour intervals
 */
export async function getForecastByCoords(lat: number, lon: number): Promise<ForecastPoint[]> {
  try {
    const response = await api.get<OpenWeatherForecastResponse>('/forecast', {
      params: { lat, lon }
    });
    return mapForecast(response.data);
  } catch (error) {
    handleApiError(error, 'get forecast by coordinates');
  }
}