// Common API response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

// Generic error handling
export interface AppError {
  message: string;
  code?: string | number;
  details?: unknown;
}

// Loading states for components
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// Common component props
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// Environment configuration
export interface AppConfig {
  openWeatherApiKey: string;
  openWeatherBaseUrl: string;
}