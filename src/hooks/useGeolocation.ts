import { useState, useCallback } from 'react';

interface GeolocationCoords {
  lat: number;
  lon: number;
}

interface UseGeolocationReturn {
  coords: GeolocationCoords | null;
  loading: boolean;
  error: Error | null;
  requestLocation: () => void;
}

/**
 * Hook to get user's current geolocation using the browser Geolocation API
 * Handles permissions, timeouts, and provides manual location request
 */
export function useGeolocation(): UseGeolocationReturn {
  const [coords, setCoords] = useState<GeolocationCoords | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const requestLocation = useCallback(() => {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      setError(new Error('Geolocation is not supported by this browser. Please search for a city manually.'));
      return;
    }

    setLoading(true);
    setError(null);

    // First attempt with high accuracy
    const tryHighAccuracy = () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // Success: extract coordinates
          console.log('Location found:', position.coords.latitude, position.coords.longitude);
          setCoords({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
          setError(null);
          setLoading(false);
        },
        (geolocationError) => {
          console.error('High accuracy failed:', geolocationError);
          // If high accuracy fails, try with lower accuracy
          tryLowAccuracy();
        },
        {
          enableHighAccuracy: true,
          timeout: 10000, // 10 seconds for high accuracy
          maximumAge: 60000, // 1 minute cache for high accuracy
        }
      );
    };

    // Fallback with lower accuracy requirements
    const tryLowAccuracy = () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('Location found (low accuracy):', position.coords.latitude, position.coords.longitude);
          setCoords({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
          setError(null);
          setLoading(false);
        },
        (geolocationError) => {
          console.error('Low accuracy also failed:', geolocationError);
          // Handle different error types with detailed messages
          let message = 'Failed to get location';
          let suggestions = '';

          switch (geolocationError.code) {
            case geolocationError.PERMISSION_DENIED:
              message = 'Location access denied';
              suggestions = 'Please enable location permissions in your browser settings and refresh the page.';
              break;
            case geolocationError.POSITION_UNAVAILABLE:
              message = 'Location service unavailable';
              suggestions = 'This could be due to network issues or location services being disabled. Try checking your internet connection and device location settings.';
              break;
            case geolocationError.TIMEOUT:
              message = 'Location request timed out';
              suggestions = 'The request took too long. Please ensure you have a stable connection and try again.';
              break;
            default:
              message = 'Unable to determine location';
              suggestions = 'This might be due to browser restrictions or device settings. You can search for your city manually instead.';
          }

          setError(new Error(`${message}. ${suggestions}`));
          setCoords(null);
          setLoading(false);
        },
        {
          enableHighAccuracy: false, // Use network/cell tower location
          timeout: 20000, // 20 seconds for low accuracy
          maximumAge: 5 * 60 * 1000, // 5 minutes cache for low accuracy
        }
      );
    };

    // Start with high accuracy attempt
    tryHighAccuracy();
  }, []);

  return {
    coords,
    loading,
    error,
    requestLocation,
  };
}