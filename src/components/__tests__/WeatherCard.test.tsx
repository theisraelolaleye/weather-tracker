import { render, screen } from '@testing-library/react';
import { WeatherCard } from '../WeatherCard';
import { CurrentWeather } from '@/types/weather';

// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, width, height, className }: {
    src: string;
    alt: string;
    width: number;
    height: number;
    className?: string;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
    />
  ),
}));

describe('WeatherCard', () => {
  const mockWeatherData: CurrentWeather = {
    city: 'New York',
    country: 'US',
    temp: 25,
    feelsLike: 28,
    humidity: 65,
    windSpeed: 3.5,
    description: 'partly cloudy',
    icon: '02d',
    timestamp: 1633072800, // Oct 1, 2021 12:00:00 GMT
  };

  it('renders weather information correctly', () => {
    render(<WeatherCard weatherData={mockWeatherData} />);

    // Check location display
    expect(screen.getByText('New York, US')).toBeInTheDocument();

    // Check temperature display
    expect(screen.getByText('25°C')).toBeInTheDocument();
    expect(screen.getByText('28°C')).toBeInTheDocument(); // feels like

    // Check weather description
    expect(screen.getByText('partly cloudy')).toBeInTheDocument();

    // Check humidity
    expect(screen.getByText('65%')).toBeInTheDocument();

    // Check wind speed
    expect(screen.getByText('3.5 m/s')).toBeInTheDocument();
  });

  it('displays weather icon with correct URL', () => {
    render(<WeatherCard weatherData={mockWeatherData} />);

    const weatherIcon = screen.getByAltText('partly cloudy');
    expect(weatherIcon).toBeInTheDocument();
    expect(weatherIcon).toHaveAttribute('src', 'https://openweathermap.org/img/wn/02d@4x.png');
    expect(weatherIcon).toHaveAttribute('width', '80');
    expect(weatherIcon).toHaveAttribute('height', '80');
  });

  it('formats timestamp correctly', () => {
    render(<WeatherCard weatherData={mockWeatherData} />);

    // Should display formatted date and time
    expect(screen.getByText(new Date(1633072800 * 1000).toLocaleString())).toBeInTheDocument();
    expect(screen.getByText(new Date(1633072800 * 1000).toLocaleTimeString())).toBeInTheDocument();
  });

  it('applies custom className when provided', () => {
    const { container } = render(
      <WeatherCard weatherData={mockWeatherData} className="custom-class" />
    );

    const weatherCard = container.firstChild as HTMLElement;
    expect(weatherCard).toHaveClass('custom-class');
  });

  it('handles different weather icons correctly', () => {
    const weatherDataWithDifferentIcon = {
      ...mockWeatherData,
      icon: '01n',
      description: 'clear sky',
    };

    render(<WeatherCard weatherData={weatherDataWithDifferentIcon} />);

    const weatherIcon = screen.getByAltText('clear sky');
    expect(weatherIcon).toHaveAttribute('src', 'https://openweathermap.org/img/wn/01n@4x.png');
  });

  it('handles edge case values correctly', () => {
    const edgeCaseWeather: CurrentWeather = {
      city: 'Test City',
      country: 'TC',
      temp: 0,
      feelsLike: -5,
      humidity: 100,
      windSpeed: 0,
      description: 'test weather',
      icon: 'test',
      timestamp: 0,
    };

    render(<WeatherCard weatherData={edgeCaseWeather} />);

    expect(screen.getByText('0°C')).toBeInTheDocument();
    expect(screen.getByText('-5°C')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('0.0 m/s')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<WeatherCard weatherData={mockWeatherData} />);

    // Check that headings are properly structured
    const cityHeading = screen.getByRole('heading', { level: 2 });
    expect(cityHeading).toHaveTextContent('New York, US');

    // Check that the weather icon has proper alt text
    const weatherIcon = screen.getByAltText('partly cloudy');
    expect(weatherIcon).toBeInTheDocument();
  });

  it('rounds temperature values correctly', () => {
    const weatherDataWithDecimals = {
      ...mockWeatherData,
      temp: 25.7,
      feelsLike: 28.3,
    };

    render(<WeatherCard weatherData={weatherDataWithDecimals} />);

    expect(screen.getByText('26°C')).toBeInTheDocument(); // rounded up
    expect(screen.getByText('28°C')).toBeInTheDocument(); // rounded down
  });
});