import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders spinner with default size', () => {
    const { container } = render(<LoadingSpinner />);

    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('w-8', 'h-8'); // default md size
  });

  it('renders with small size', () => {
    const { container } = render(<LoadingSpinner size="sm" />);

    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toHaveClass('w-4', 'h-4');
  });

  it('renders with large size', () => {
    const { container } = render(<LoadingSpinner size="lg" />);

    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toHaveClass('w-12', 'h-12');
  });

  it('applies custom className when provided', () => {
    const { container } = render(<LoadingSpinner className="custom-spinner" />);

    const spinnerContainer = container.firstChild as HTMLElement;
    expect(spinnerContainer).toHaveClass('custom-spinner');
  });

  it('has correct visual structure', () => {
    const { container } = render(<LoadingSpinner />);

    // Should have the spinner animation element
    const spinnerElement = container.querySelector('[class*="animate-spin"]');
    expect(spinnerElement).toBeInTheDocument();

    // Should have border styling for visual spinner effect
    expect(spinnerElement).toHaveClass('border-4', 'border-blue-200', 'border-t-blue-500', 'rounded-full');
  });

  it('is properly centered by default', () => {
    const { container } = render(<LoadingSpinner />);

    const spinnerContainer = container.firstChild as HTMLElement;
    expect(spinnerContainer).toHaveClass('flex', 'justify-center', 'items-center');
  });

  it('combines custom className with default classes', () => {
    const { container } = render(<LoadingSpinner className="my-custom-class" />);

    const spinnerContainer = container.firstChild as HTMLElement;
    expect(spinnerContainer).toHaveClass('flex', 'justify-center', 'items-center', 'my-custom-class');
  });

  it('maintains proper aspect ratio for all sizes', () => {
    const { container: smContainer } = render(<LoadingSpinner size="sm" />);
    const { container: mdContainer } = render(<LoadingSpinner size="md" />);
    const { container: lgContainer } = render(<LoadingSpinner size="lg" />);

    const smSpinner = smContainer.querySelector('.animate-spin');
    const mdSpinner = mdContainer.querySelector('.animate-spin');
    const lgSpinner = lgContainer.querySelector('.animate-spin');

    // All should have equal width and height classes
    expect(smSpinner).toHaveClass('w-4', 'h-4');
    expect(mdSpinner).toHaveClass('w-8', 'h-8');
    expect(lgSpinner).toHaveClass('w-12', 'h-12');
  });

  it('has consistent styling across all sizes', () => {
    const { container } = render(<LoadingSpinner size="lg" />);

    const spinner = container.querySelector('.animate-spin');

    // Should maintain consistent border and animation styling regardless of size
    expect(spinner).toHaveClass('border-4', 'border-blue-200', 'border-t-blue-500', 'rounded-full', 'animate-spin');
  });
});