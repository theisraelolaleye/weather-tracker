import { useState, useEffect } from 'react';

const FAVORITES_KEY = 'weather-favorites';

/**
 * Hook for managing favorite cities in localStorage
 */
export const useFavorites = () => {
  const [favorites, setFavorites] = useState<string[]>([]);

  // Load favorites from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setFavorites(parsed);
        }
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  }, []);

  // Save favorites to localStorage whenever favorites change
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error('Failed to save favorites:', error);
    }
  }, [favorites]);

  const addFavorite = (city: string) => {
    const trimmedCity = city.trim();
    if (!trimmedCity) {
      return; // Don't add empty cities
    }

    const normalizedCity = trimmedCity.toLowerCase();
    setFavorites(prev => {
      if (prev.some(fav => fav.toLowerCase() === normalizedCity)) {
        return prev; // Already exists
      }
      return [...prev, trimmedCity];
    });
  };

  const removeFavorite = (city: string) => {
    const normalizedCity = city.trim().toLowerCase();
    setFavorites(prev => prev.filter(fav => fav.toLowerCase() !== normalizedCity));
  };

  const isFavorite = (city: string): boolean => {
    const normalizedCity = city.trim().toLowerCase();
    return favorites.some(fav => fav.toLowerCase() === normalizedCity);
  };

  const clearFavorites = () => {
    setFavorites([]);
  };

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    clearFavorites,
  };
};