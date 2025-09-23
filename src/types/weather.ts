// Core weather types used throughout the application

/**
 * Current weather data for UI components
 */
export interface CurrentWeather {
  city: string;
  country: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  timestamp: number;
}

/**
 * Individual forecast point (3-hour interval)
 */
export interface ForecastPoint {
  timestamp: number;
  temp: number;
  min: number;
  max: number;
  description: string;
  icon: string;
}

/**
 * Daily forecast aggregate containing multiple forecast points
 */
export interface ForecastDay {
  date: string; // YYYY-MM-DD format
  minTemp: number;
  maxTemp: number;
  avgTemp: number;
  points: ForecastPoint[];
}

// Legacy types for backward compatibility (if needed)
// Core weather data interfaces based on OpenWeatherMap API responses
export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface MainWeatherData {
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  pressure: number;
  humidity: number;
  sea_level?: number;
  grnd_level?: number;
}

export interface WindData {
  speed: number;
  deg: number;
  gust?: number;
}

export interface CloudData {
  all: number;
}

export interface RainData {
  '1h'?: number;
  '3h'?: number;
}

export interface SnowData {
  '1h'?: number;
  '3h'?: number;
}

export interface SystemData {
  type?: number;
  id?: number;
  country: string;
  sunrise: number;
  sunset: number;
}

export interface CoordinatesData {
  lon: number;
  lat: number;
}

// Current weather API response
export interface CurrentWeatherResponse {
  coord: CoordinatesData;
  weather: WeatherCondition[];
  base: string;
  main: MainWeatherData;
  visibility: number;
  wind: WindData;
  clouds: CloudData;
  rain?: RainData;
  snow?: SnowData;
  dt: number;
  sys: SystemData;
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

// Forecast item for 5-day/3-hour forecast
export interface ForecastItem {
  dt: number;
  main: MainWeatherData;
  weather: WeatherCondition[];
  clouds: CloudData;
  wind: WindData;
  visibility: number;
  pop: number; // Probability of precipitation
  rain?: RainData;
  snow?: SnowData;
  sys: {
    pod: string; // Part of day (n-night, d-day)
  };
  dt_txt: string;
}

export interface ForecastCity {
  id: number;
  name: string;
  coord: CoordinatesData;
  country: string;
  population: number;
  timezone: number;
  sunrise: number;
  sunset: number;
}

// 5-day forecast API response
export interface ForecastResponse {
  cod: string;
  message: number;
  cnt: number;
  list: ForecastItem[];
  city: ForecastCity;
}

// Processed weather data for display
export interface ProcessedWeatherData {
  location: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  description: string;
  icon: string;
  visibility: number;
  timestamp: number;
}

// Processed forecast data for display
export interface ProcessedForecastItem {
  date: string;
  time: string;
  temperature: number;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  precipitationProbability: number;
}

// Error response from API
export interface WeatherApiError {
  cod: number;
  message: string;
}

// Location search types
export interface LocationCoordinates {
  lat: number;
  lon: number;
}

export interface SearchLocationParams {
  q?: string; // City name, state code and country code divided by comma
  lat?: number;
  lon?: number;
  appid: string;
  units?: 'metric' | 'imperial' | 'kelvin';
}