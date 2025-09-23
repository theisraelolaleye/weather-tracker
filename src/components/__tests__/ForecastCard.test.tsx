import { render, screen } from '@testing-library/react';
import { ForecastCard } from '../ForecastCard';
import { ForecastDay } from '@/types/weather';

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

describe('ForecastCard', () => {
  const mockForecastData: ForecastDay[] = [
    {
      date: '2023-10-01',
      minTemp: 15,
      maxTemp: 25,
      avgTemp: 20,
      points: [
        {
          timestamp: 1633072800,
          temp: 20,
          min: 15,
          max: 25,
          description: 'sunny',
          icon: '01d',
        },
        {
          timestamp: 1633115400, // noon
          temp: 25,
          min: 15,
          max: 25,
          description: 'partly cloudy',
          icon: '02d',
        },
      ],
    },
    {
      date: '2023-10-02',
      minTemp: 18,
      maxTemp: 28,
      avgTemp: 23,
      points: [
        {
          timestamp: 1633159200,
          temp: 23,
          min: 18,
          max: 28,
          description: 'cloudy',
          icon: '03d',
        },
      ],
    },
  ];

  it('renders forecast heading', () => {
    render(<ForecastCard forecastItems={mockForecastData} />);

    expect(screen.getByText('5-Day Forecast')).toBeInTheDocument();
  });

  it('renders all forecast days', () => {
    render(<ForecastCard forecastItems={mockForecastData} />);

    // Should render both forecast days
    expect(screen.getByText('Sun, Oct 1')).toBeInTheDocument();
    expect(screen.getByText('Mon, Oct 2')).toBeInTheDocument();
  });

  it('displays temperature ranges correctly', () => {
    render(<ForecastCard forecastItems={mockForecastData} />);

    // Check max temperatures
    expect(screen.getByText('25°C')).toBeInTheDocument();
    expect(screen.getByText('28°C')).toBeInTheDocument();

    // Check min temperatures
    expect(screen.getByText('L: 15°C')).toBeInTheDocument();
    expect(screen.getByText('L: 18°C')).toBeInTheDocument();
  });

  it('shows weather icons for representative points', () => {
    render(<ForecastCard forecastItems={mockForecastData} />);

    // Should show icons for representative weather points
    const icons = screen.getAllByRole('img');
    expect(icons).toHaveLength(2); // One for each day
    expect(icons[0]).toHaveAttribute('src', 'https://openweathermap.org/img/wn/02d@2x.png');
    expect(icons[1]).toHaveAttribute('src', 'https://openweathermap.org/img/wn/03d@2x.png');
  });

  it('prefers noon time point for representation', () => {
    render(<ForecastCard forecastItems={mockForecastData} />);

    // First day should use the noon point (12:00 PM) description
    expect(screen.getByText('partly cloudy')).toBeInTheDocument();
    // Second day only has one point, so it uses that
    expect(screen.getByText('cloudy')).toBeInTheDocument();
  });

  it('applies custom className when provided', () => {
    const { container } = render(
      <ForecastCard forecastItems={mockForecastData} className="custom-forecast" />
    );

    const forecastCard = container.firstChild as HTMLElement;
    expect(forecastCard).toHaveClass('custom-forecast');
  });

  it('handles empty forecast data', () => {
    render(<ForecastCard forecastItems={[]} />);

    expect(screen.getByText('5-Day Forecast')).toBeInTheDocument();
    // Should not crash and should not render any forecast items
    expect(screen.queryByText('°C')).not.toBeInTheDocument();
  });

  it('limits display to 5 days maximum', () => {
    const manyDays: ForecastDay[] = Array.from({ length: 10 }, (_, i) => ({
      date: `2023-10-${String(i + 1).padStart(2, '0')}`,
      minTemp: 10 + i,
      maxTemp: 20 + i,
      avgTemp: 15 + i,
      points: [
        {
          timestamp: 1633072800 + i * 86400,
          temp: 15 + i,
          min: 10 + i,
          max: 20 + i,
          description: `day ${i + 1}`,
          icon: '01d',
        },
      ],
    }));

    render(<ForecastCard forecastItems={manyDays} />);

    // Should only show first 5 days
    expect(screen.getByText('day 1')).toBeInTheDocument();
    expect(screen.getByText('day 5')).toBeInTheDocument();
    expect(screen.queryByText('day 6')).not.toBeInTheDocument();
  });

  it('handles single point per day correctly', () => {
    const singlePointDay: ForecastDay[] = [
      {
        date: '2023-10-01',
        minTemp: 20,
        maxTemp: 20,
        avgTemp: 20,
        points: [
          {
            timestamp: 1633072800,
            temp: 20,
            min: 20,
            max: 20,
            description: 'single point',
            icon: '01d',
          },
        ],
      },
    ];

    render(<ForecastCard forecastItems={singlePointDay} />);

    expect(screen.getByText('single point')).toBeInTheDocument();
    expect(screen.getByText('20°C')).toBeInTheDocument();
  });

  it('has proper semantic structure', () => {
    render(<ForecastCard forecastItems={mockForecastData} />);

    // Check heading structure
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent('5-Day Forecast');

    // Check that forecast items are in a logical structure
    const forecastContainer = screen.getByText('5-Day Forecast').closest('div');
    expect(forecastContainer).toBeInTheDocument();
  });

  it('formats dates correctly', () => {
    render(<ForecastCard forecastItems={mockForecastData} />);

    // Dates should be formatted as "Day, Mon DD"
    expect(screen.getByText('Sun, Oct 1')).toBeInTheDocument();
    expect(screen.getByText('Mon, Oct 2')).toBeInTheDocument();
  });
});