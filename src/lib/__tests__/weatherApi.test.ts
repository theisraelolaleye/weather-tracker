import { getCurrentByCity, getForecastByCity, getCurrentByCoords, getForecastByCoords } from '../weatherApi';
import { api } from '../http';

// Mock environment variables
process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY = 'test-api-key';

// Mock the http module
jest.mock('../http');

const mockedApi = api as jest.Mocked<typeof api>;

describe('weatherApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getCurrentByCity', () => {
    it('fetches and transforms current weather data', async () => {
      const mockApiResponse = {
        main: {
          temp: 20,
          feels_like: 22,
          humidity: 65,
        },
        weather: [
          {
            main: 'Clouds',
            description: 'partly cloudy',
            icon: '02d',
          },
        ],
        wind: {
          speed: 5.2,
        },
        dt: 1633072800,
        name: 'London',
        sys: {
          country: 'GB',
        },
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      const result = await getCurrentByCity('London');

      expect(result).toEqual({
        temperature: 20,
        feels_like: 22,
        humidity: 65,
        wind_speed: 5.2,
        weather_main: 'Clouds',
        weather_description: 'partly cloudy',
        icon: '02d',
        timestamp: 1633072800,
        location: 'London',
        country: 'GB',
      });

      expect(mockedApi.get).toHaveBeenCalledWith('/weather', {
        params: {
          q: 'London',
        },
      });
    });

    it('handles API errors gracefully', async () => {
      const mockError = new Error('City not found');
      mockedApi.get.mockRejectedValue(mockError);

      await expect(getCurrentByCity('InvalidCity')).rejects.toThrow();
    });

    it('handles missing weather data in API response', async () => {
      const mockApiResponse = {
        main: {
          temp: 20,
          feels_like: 22,
          humidity: 65,
        },
        weather: [], // Empty weather array
        wind: {
          speed: 5.2,
        },
        dt: 1633072800,
        name: 'London',
        sys: {
          country: 'GB',
        },
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      await expect(getCurrentByCity('London')).rejects.toThrow();
    });

    it('handles special characters in city names', async () => {
      const mockApiResponse = {
        main: {
          temp: 25,
          feels_like: 27,
          humidity: 80,
        },
        weather: [
          {
            main: 'Clear',
            description: 'clear sky',
            icon: '01d',
          },
        ],
        wind: {
          speed: 2.5,
        },
        dt: 1633072800,
        name: 'São Paulo',
        sys: {
          country: 'BR',
        },
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      const result = await getCurrentByCity('São Paulo');

      expect(result.location).toBe('São Paulo');
      expect(result.country).toBe('BR');
      expect(mockedApi.get).toHaveBeenCalledWith('/weather', {
        params: {
          q: 'São Paulo',
        },
      });
    });

    it('rounds temperature and wind speed values', async () => {
      const mockApiResponse = {
        main: {
          temp: 20.67,
          feels_like: 22.34,
          humidity: 65,
        },
        weather: [
          {
            main: 'Clear',
            description: 'clear sky',
            icon: '01d',
          },
        ],
        wind: {
          speed: 5.234,
        },
        dt: 1633072800,
        name: 'London',
        sys: {
          country: 'GB',
        },
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      const result = await getCurrentByCity('London');

      expect(result.temperature).toBe(21); // Rounded
      expect(result.feels_like).toBe(22); // Rounded
      expect(result.wind_speed).toBe(5.2); // Rounded to 1 decimal
    });

    it('uses correct API parameters', async () => {
      const mockApiResponse = {
        main: { temp: 20, feels_like: 22, humidity: 65 },
        weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
        wind: { speed: 5.2 },
        dt: 1633072800,
        name: 'London',
        sys: { country: 'GB' },
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      await getCurrentByCity('London');

      expect(mockedApi.get).toHaveBeenCalledWith('/weather', {
        params: {
          q: 'London',
        },
      });
    });
  });

  describe('getCurrentByCoords', () => {
    it('fetches weather data by coordinates', async () => {
      const mockApiResponse = {
        main: { temp: 18, feels_like: 20, humidity: 70 },
        weather: [{ main: 'Rain', description: 'light rain', icon: '10d' }],
        wind: { speed: 3.5 },
        dt: 1633072800,
        name: 'London',
        sys: { country: 'GB' },
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      const result = await getCurrentByCoords(51.5074, -0.1278);

      expect(result.temperature).toBe(18);
      expect(result.location).toBe('London');
      expect(mockedApi.get).toHaveBeenCalledWith('/weather', {
        params: {
          lat: 51.5074,
          lon: -0.1278,
        },
      });
    });
  });

  describe('getForecastByCity', () => {
    it('fetches and transforms forecast data', async () => {
      const mockApiResponse = {
        list: [
          {
            dt: 1633072800,
            main: {
              temp: 20,
              feels_like: 22,
              humidity: 65,
            },
            weather: [
              {
                main: 'Clear',
                description: 'clear sky',
                icon: '01d',
              },
            ],
            wind: {
              speed: 5.2,
            },
            dt_txt: '2023-10-01 12:00:00',
          },
          {
            dt: 1633159200,
            main: {
              temp: 25,
              feels_like: 24,
              humidity: 55,
            },
            weather: [
              {
                main: 'Clouds',
                description: 'partly cloudy',
                icon: '02d',
              },
            ],
            wind: {
              speed: 3.1,
            },
            dt_txt: '2023-10-02 12:00:00',
          },
        ],
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      const result = await getForecastByCity('London');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        date: '2023-10-01',
        temperature: 20,
        feels_like: 22,
        humidity: 65,
        wind_speed: 5.2,
        weather_main: 'Clear',
        weather_description: 'clear sky',
        icon: '01d',
        timestamp: 1633072800,
      });

      expect(mockedApi.get).toHaveBeenCalledWith('/forecast', {
        params: {
          q: 'London',
        },
      });
    });

    it('handles empty forecast data', async () => {
      const mockApiResponse = {
        list: [],
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      const result = await getForecastByCity('London');

      expect(result).toEqual([]);
    });

    it('handles forecast API errors', async () => {
      const mockError = new Error('Forecast not available');
      mockedApi.get.mockRejectedValue(mockError);

      await expect(getForecastByCity('InvalidCity')).rejects.toThrow();
    });

    it('converts timestamps to proper date format', async () => {
      const mockApiResponse = {
        list: [
          {
            dt: 1633072800, // Unix timestamp
            main: { temp: 20, feels_like: 22, humidity: 65 },
            weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
            wind: { speed: 5.2 },
            dt_txt: '2023-10-01 12:00:00',
          },
        ],
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      const result = await getForecastByCity('London');

      expect(result[0].date).toBe('2023-10-01');
      expect(result[0].timestamp).toBe(1633072800);
    });

    it('rounds forecast values appropriately', async () => {
      const mockApiResponse = {
        list: [
          {
            dt: 1633072800,
            main: { temp: 20.67, feels_like: 22.34, humidity: 65 },
            weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
            wind: { speed: 5.234 },
            dt_txt: '2023-10-01 12:00:00',
          },
        ],
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      const result = await getForecastByCity('London');

      expect(result[0].temperature).toBe(21); // Rounded
      expect(result[0].feels_like).toBe(22); // Rounded
      expect(result[0].wind_speed).toBe(5.2); // Rounded to 1 decimal
    });
  });

  describe('getForecastByCoords', () => {
    it('fetches forecast data by coordinates', async () => {
      const mockApiResponse = {
        list: [
          {
            dt: 1633072800,
            main: { temp: 18, feels_like: 20, humidity: 70 },
            weather: [{ main: 'Rain', description: 'light rain', icon: '10d' }],
            wind: { speed: 3.5 },
            dt_txt: '2023-10-01 12:00:00',
          },
        ],
      };

      mockedApi.get.mockResolvedValue({ data: mockApiResponse });

      const result = await getForecastByCoords(51.5074, -0.1278);

      expect(result).toHaveLength(1);
      expect(result[0].temperature).toBe(18);
      expect(mockedApi.get).toHaveBeenCalledWith('/forecast', {
        params: {
          lat: 51.5074,
          lon: -0.1278,
        },
      });
    });
  });

  describe('error handling', () => {
    it('handles network errors appropriately', async () => {
      const networkError = new Error('Network Error');
      mockedApi.get.mockRejectedValue(networkError);

      await expect(getCurrentByCity('London')).rejects.toThrow();
    });

    it('handles malformed API responses', async () => {
      const malformedResponse = {
        // Missing required fields
        main: {},
        weather: [],
      };

      mockedApi.get.mockResolvedValue({ data: malformedResponse });

      await expect(getCurrentByCity('London')).rejects.toThrow();
    });
  });
});