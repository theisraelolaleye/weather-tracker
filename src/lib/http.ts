import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { AppError } from '@/types';

// Environment configuration
const config = {
  baseURL: process.env.NEXT_PUBLIC_OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5',
  apiKey: process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY,
};

// Validate required environment variables
if (!config.apiKey) {
  throw new Error('NEXT_PUBLIC_OPENWEATHER_API_KEY is required');
}

// Create axios instance with default configuration
const api: AxiosInstance = axios.create({
  baseURL: config.baseURL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add API key to all requests
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add API key to query parameters
    if (!config.params) {
      config.params = {};
    }
    config.params.appid = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
    config.params.units = 'metric'; // Default to metric units

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    // Transform axios errors into our AppError format
    const appError: AppError = {
      message: 'An error occurred while fetching weather data',
      code: error.response?.status || 'UNKNOWN_ERROR',
      details: error.response?.data || error.message,
    };

    // Handle specific error cases
    if (error.response) {
      switch (error.response.status) {
        case 401:
          appError.message = 'Invalid API key. Please check your OpenWeatherMap API key.';
          appError.code = 'INVALID_API_KEY';
          break;
        case 404:
          appError.message = 'Location not found. Please check the city name and try again.';
          appError.code = 'LOCATION_NOT_FOUND';
          break;
        case 429:
          appError.message = 'API rate limit exceeded. Please try again later.';
          appError.code = 'RATE_LIMIT_EXCEEDED';
          break;
        case 500:
        case 502:
        case 503:
        case 504:
          appError.message = 'Weather service is temporarily unavailable. Please try again later.';
          appError.code = 'SERVICE_UNAVAILABLE';
          break;
        default:
          appError.message = error.response.data?.message || 'An unexpected error occurred';
      }
    } else if (error.request) {
      // Request was made but no response received
      appError.message = 'Network error. Please check your internet connection.';
      appError.code = 'NETWORK_ERROR';
    }

    return Promise.reject(appError);
  }
);

export { api };
export default api;