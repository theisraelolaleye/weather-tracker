/**
 * Favorites manager for cities using localStorage
 * Stores favorite cities under the key 'wt:favorites'
 */

const FAVORITES_KEY = 'wt:favorites';

/**
 * Safely access localStorage with fallback for SSR or disabled localStorage
 */
function getLocalStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

/**
 * Get all favorite cities from localStorage
 * @returns Array of favorite city names
 */
export function getFavorites(): string[] {
  try {
    const storage = getLocalStorage();
    if (!storage) return [];

    const stored = storage.getItem(FAVORITES_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    // Ensure we return an array of strings
    return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string') : [];
  } catch (error) {
    // If anything goes wrong, return empty array
    console.warn('Failed to load favorites from localStorage:', error);
    return [];
  }
}

/**
 * Add a city to favorites
 * @param city - City name to add (will be trimmed and deduplicated)
 */
export function addFavorite(city: string): void {
  try {
    const storage = getLocalStorage();
    if (!storage) return;

    const trimmedCity = city.trim();
    if (!trimmedCity) return;

    const favorites = getFavorites();

    // Check if already exists (case-insensitive)
    const exists = favorites.some(fav => fav.toLowerCase() === trimmedCity.toLowerCase());
    if (exists) return;

    // Add to favorites and save
    const updated = [...favorites, trimmedCity];
    storage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  } catch (error) {
    console.warn('Failed to add favorite to localStorage:', error);
  }
}

/**
 * Remove a city from favorites
 * @param city - City name to remove (case-insensitive)
 */
export function removeFavorite(city: string): void {
  try {
    const storage = getLocalStorage();
    if (!storage) return;

    const trimmedCity = city.trim();
    if (!trimmedCity) return;

    const favorites = getFavorites();

    // Filter out the city (case-insensitive)
    const updated = favorites.filter(fav => fav.toLowerCase() !== trimmedCity.toLowerCase());

    storage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  } catch (error) {
    console.warn('Failed to remove favorite from localStorage:', error);
  }
}

/**
 * Check if a city is in favorites
 * @param city - City name to check (case-insensitive)
 * @returns True if city is in favorites
 */
export function isFavorite(city: string): boolean {
  try {
    const trimmedCity = city.trim();
    if (!trimmedCity) return false;

    const favorites = getFavorites();
    return favorites.some(fav => fav.toLowerCase() === trimmedCity.toLowerCase());
  } catch (error) {
    console.warn('Failed to check favorite status:', error);
    return false;
  }
}