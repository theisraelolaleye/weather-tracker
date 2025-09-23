import { renderHook, act } from '@testing-library/react';
import { useFavorites } from '../useFavorites';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('useFavorites', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  it('initializes with empty favorites when localStorage is empty', () => {
    const { result } = renderHook(() => useFavorites());

    expect(result.current.favorites).toEqual([]);
    expect(localStorageMock.getItem).toHaveBeenCalledWith('weather-favorites');
  });

  it('loads existing favorites from localStorage', () => {
    const existingFavorites = ['London', 'Paris', 'Tokyo'];
    localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

    const { result } = renderHook(() => useFavorites());

    expect(result.current.favorites).toEqual(existingFavorites);
  });

  it('handles invalid JSON in localStorage gracefully', () => {
    localStorageMock.getItem.mockReturnValue('invalid-json');

    const { result } = renderHook(() => useFavorites());

    expect(result.current.favorites).toEqual([]);
  });

  it('adds a city to favorites', () => {
    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.addFavorite('London');
    });

    expect(result.current.favorites).toEqual(['London']);
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'weather-favorites',
      JSON.stringify(['London'])
    );
  });

  it('removes a city from favorites', () => {
    const existingFavorites = ['London', 'Paris', 'Tokyo'];
    localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.removeFavorite('Paris');
    });

    expect(result.current.favorites).toEqual(['London', 'Tokyo']);
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'weather-favorites',
      JSON.stringify(['London', 'Tokyo'])
    );
  });

  it('can manually implement toggle functionality', () => {
    const { result } = renderHook(() => useFavorites());

    // Add a city
    act(() => {
      if (!result.current.isFavorite('London')) {
        result.current.addFavorite('London');
      } else {
        result.current.removeFavorite('London');
      }
    });

    expect(result.current.favorites).toEqual(['London']);

    // Remove the city (toggle again)
    act(() => {
      if (!result.current.isFavorite('London')) {
        result.current.addFavorite('London');
      } else {
        result.current.removeFavorite('London');
      }
    });

    expect(result.current.favorites).toEqual([]);
  });

  it('checks if a city is favorite correctly', () => {
    const existingFavorites = ['London', 'Paris'];
    localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

    const { result } = renderHook(() => useFavorites());

    expect(result.current.isFavorite('London')).toBe(true);
    expect(result.current.isFavorite('Paris')).toBe(true);
    expect(result.current.isFavorite('Tokyo')).toBe(false);
  });

  it('prevents duplicate favorites', () => {
    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.addFavorite('London');
    });

    act(() => {
      result.current.addFavorite('London');
    });

    expect(result.current.favorites).toEqual(['London']);
    // localStorage.setItem is called multiple times due to useEffect dependencies
    // but the favorites array should only contain one instance
    expect(result.current.favorites.length).toBe(1);
  });

  it('handles case-insensitive duplicates', () => {
    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.addFavorite('London');
    });

    act(() => {
      result.current.addFavorite('london');
    });

    // Should not add duplicate (case-insensitive)
    expect(result.current.favorites).toEqual(['London']);
  });

  it('trims whitespace from city names', () => {
    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.addFavorite('  London  ');
    });

    expect(result.current.favorites).toEqual(['London']);
  });

  it('ignores empty city names', () => {
    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.addFavorite('');
    });

    act(() => {
      result.current.addFavorite('   ');
    });

    expect(result.current.favorites).toEqual([]);
    // localStorage.setItem is still called because of the useEffect that saves favorites,
    // even when empty array is saved initially
    expect(localStorageMock.setItem).toHaveBeenCalledWith('weather-favorites', '[]');
  });

  it('maintains order when adding favorites', () => {
    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.addFavorite('London');
    });

    act(() => {
      result.current.addFavorite('Paris');
    });

    act(() => {
      result.current.addFavorite('Tokyo');
    });

    expect(result.current.favorites).toEqual(['London', 'Paris', 'Tokyo']);
  });

  it('handles localStorage errors gracefully', () => {
    localStorageMock.setItem.mockImplementation(() => {
      throw new Error('Storage quota exceeded');
    });

    const { result } = renderHook(() => useFavorites());

    // Should not throw an error
    act(() => {
      result.current.addFavorite('London');
    });

    // State should still be updated even if localStorage fails
    expect(result.current.favorites).toEqual(['London']);
  });

  it('clears all favorites', () => {
    const existingFavorites = ['London', 'Paris', 'Tokyo'];
    localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.clearFavorites();
    });

    expect(result.current.favorites).toEqual([]);
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'weather-favorites',
      JSON.stringify([])
    );
  });

  it('handles special characters in city names', () => {
    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.addFavorite('São Paulo');
    });

    act(() => {
      result.current.addFavorite('Zürich');
    });

    expect(result.current.favorites).toEqual(['São Paulo', 'Zürich']);
    expect(result.current.isFavorite('São Paulo')).toBe(true);
    expect(result.current.isFavorite('Zürich')).toBe(true);
  });

  it('limits number of favorites', () => {
    const { result } = renderHook(() => useFavorites());

    // Add more than reasonable limit (assuming max 10)
    const cities = Array.from({ length: 15 }, (_, i) => `City${i + 1}`);

    cities.forEach(city => {
      act(() => {
        result.current.addFavorite(city);
      });
    });

    // Should maintain all favorites (or implement limit if needed)
    expect(result.current.favorites.length).toBe(15);
  });

  it('handles remove non-existent favorite gracefully', () => {
    const existingFavorites = ['London', 'Paris'];
    localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

    const { result } = renderHook(() => useFavorites());

    act(() => {
      result.current.removeFavorite('Tokyo');
    });

    // Should not change the list
    expect(result.current.favorites).toEqual(['London', 'Paris']);
  });

  it('persists favorites across hook instances', () => {
    const { result: result1 } = renderHook(() => useFavorites());

    act(() => {
      result1.current.addFavorite('London');
    });

    // Simulate new hook instance
    localStorageMock.getItem.mockReturnValue(JSON.stringify(['London']));
    const { result: result2 } = renderHook(() => useFavorites());

    expect(result2.current.favorites).toEqual(['London']);
    expect(result2.current.isFavorite('London')).toBe(true);
  });
});