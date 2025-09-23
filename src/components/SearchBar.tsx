'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { debounce } from 'lodash';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  placeholder?: string;
  className?: string;
}

/**
 * Search bar component for city search with navigation
 * Features debounced input and navigation to city pages
 */
export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Search city (e.g., London, New York)',
  className = '',
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const router = useRouter();

  // Debounced search function
  const debouncedSearch = useMemo(
    () => debounce((searchTerm: string) => {
      if (searchTerm.length > 2) {
        // Here you could add actual city suggestions from an API
        // For now, we'll show some basic suggestions
        const commonCities = [
          'London', 'New York', 'Paris', 'Tokyo', 'Sydney', 'Berlin',
          'Madrid', 'Rome', 'Amsterdam', 'Barcelona', 'Vienna', 'Prague'
        ];
        const filtered = commonCities.filter(city =>
          city.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setSuggestions(filtered.slice(0, 5));
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300),
    []
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSearch(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      navigateToCity(trimmedQuery);
    }
  };

  const navigateToCity = (cityName: string) => {
    setShowSuggestions(false);
    router.push(`/city/${encodeURIComponent(cityName)}`);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (city: string) => {
    setQuery(city);
    navigateToCity(city);
  };

  const handleBlur = () => {
    // Delay hiding suggestions to allow click events
    setTimeout(() => setShowSuggestions(false), 150);
  };

  return (
    <div className={`w-full max-w-md mx-auto relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <label htmlFor="city-search" className="sr-only">
          Search city
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
          </div>
          <input
            id="city-search"
            type="text"
            value={query}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onFocus={() => query.length > 2 && setShowSuggestions(true)}
            placeholder={placeholder}
            className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute inset-y-0 right-0 pr-3 flex items-center hover:text-gray-600 focus:outline-none focus:text-gray-600"
              aria-label="Clear search"
            >
              <X className="h-5 w-5 text-gray-400" />
            </button>
          )}
        </div>
      </form>

      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
          {suggestions.map((city, index) => (
            <button
              key={city}
              onClick={() => handleSuggestionClick(city)}
              className={`w-full px-4 py-2 text-left text-gray-900 hover:bg-gray-100 focus:outline-none focus:bg-gray-100 ${index === 0 ? 'rounded-t-lg' : ''
                } ${index === suggestions.length - 1 ? 'rounded-b-lg' : ''
                }`}
            >
              <div className="flex items-center">
                <Search className="h-4 w-4 text-gray-400 mr-3" />
                <span>{city}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};