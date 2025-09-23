import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WeatherTracker - Weather Forecast App',
  description: 'Get current weather and 5-day forecast for any location worldwide',
  keywords: ['weather', 'forecast', 'temperature', 'climate', 'meteorology'],
  authors: [{ name: 'WeatherTracker Team' }],
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}