import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorMessage } from '../ErrorMessage';
import { AppError } from '@/types/common';

describe('ErrorMessage', () => {
  const defaultError: AppError = {
    message: 'Network connection failed',
    code: 'TEST_ERROR',
  };

  const defaultProps = {
    error: defaultError,
  };

  it('renders error message', () => {
    render(<ErrorMessage {...defaultProps} />);

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Something went wrong');
    expect(screen.getByText('Network connection failed')).toBeInTheDocument(); // The actual error message
  });

  it('displays error icon', () => {
    const { container } = render(<ErrorMessage {...defaultProps} />);

    // Should have an error icon (X mark in circle)
    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveClass('text-red-400');
  });

  it('applies custom className when provided', () => {
    const { container } = render(<ErrorMessage {...defaultProps} className="custom-error" />);

    const errorContainer = container.firstChild as HTMLElement;
    expect(errorContainer).toHaveClass('custom-error');
  });

  it('renders retry button when onRetry is provided', () => {
    const mockRetry = jest.fn();
    render(<ErrorMessage {...defaultProps} onRetry={mockRetry} />);

    const retryButton = screen.getByRole('button', { name: /try again/i });
    expect(retryButton).toBeInTheDocument();
  });

  it('calls onRetry when retry button is clicked', async () => {
    const mockRetry = jest.fn();
    const user = userEvent.setup();

    render(<ErrorMessage {...defaultProps} onRetry={mockRetry} />);

    const retryButton = screen.getByRole('button', { name: /try again/i });
    await user.click(retryButton);

    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('does not render retry button when onRetry is not provided', () => {
    render(<ErrorMessage {...defaultProps} />);

    const retryButton = screen.queryByRole('button', { name: /try again/i });
    expect(retryButton).not.toBeInTheDocument();
  });

  it('handles long error messages', () => {
    const longMessage = 'This is a very long error message that should wrap properly and not break the layout of the application interface';
    const longError: AppError = { message: longMessage };

    render(<ErrorMessage error={longError} />);

    expect(screen.getByText(longMessage)).toBeInTheDocument();
  });

  it('renders nothing when error is null', () => {
    const { container } = render(<ErrorMessage error={null} />);

    expect(container.firstChild).toBeNull();
  });

  it('handles JavaScript Error objects', () => {
    const jsError = new Error('JavaScript error occurred');

    render(<ErrorMessage error={jsError} />);

    expect(screen.getByText('JavaScript error occurred')).toBeInTheDocument();
  });

  it('has proper styling for error state', () => {
    const { container } = render(<ErrorMessage {...defaultProps} />);

    const errorContainer = container.firstChild as HTMLElement;

    // Should have error-related styling classes
    expect(errorContainer).toHaveClass('bg-red-50', 'border', 'border-red-200', 'rounded-lg', 'p-4');
  });

  it('has proper semantic structure', () => {
    render(<ErrorMessage {...defaultProps} />);

    // Should have proper heading structure
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveTextContent('Something went wrong');
  });

  it('maintains accessibility with retry button', () => {
    const mockRetry = jest.fn();
    render(<ErrorMessage {...defaultProps} onRetry={mockRetry} />);

    const retryButton = screen.getByRole('button', { name: /try again/i });

    // Button should be accessible and have proper focus styles
    expect(retryButton).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-red-500');
  });

  it('supports keyboard interaction for retry button', async () => {
    const mockRetry = jest.fn();
    const user = userEvent.setup();

    render(<ErrorMessage {...defaultProps} onRetry={mockRetry} />);

    const retryButton = screen.getByRole('button', { name: /try again/i });

    // Focus the button and press Enter
    retryButton.focus();
    await user.keyboard('{Enter}');

    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('handles AppError with code', () => {
    const errorWithCode: AppError = {
      message: 'Network error',
      code: 'NETWORK_ERROR',
      details: { status: 500 }
    };

    render(<ErrorMessage error={errorWithCode} />);

    expect(screen.getByText('Network error')).toBeInTheDocument();
  });

  it('has proper text styling', () => {
    render(<ErrorMessage {...defaultProps} />);

    const heading = screen.getByRole('heading', { level: 3 });
    const message = screen.getByText(defaultProps.error.message);

    expect(heading).toHaveClass('text-sm', 'font-medium', 'text-red-800');
    expect(message).toHaveClass('text-sm', 'text-red-700');
  });

  it('has proper layout structure', () => {
    const { container } = render(<ErrorMessage {...defaultProps} />);

    const flexContainer = container.querySelector('.flex.items-start');
    expect(flexContainer).toBeInTheDocument();

    const iconContainer = container.querySelector('.flex-shrink-0');
    const contentContainer = container.querySelector('.flex-1');

    expect(iconContainer).toBeInTheDocument();
    expect(contentContainer).toBeInTheDocument();
  });

  it('retry button has hover effects', () => {
    const mockRetry = jest.fn();
    render(<ErrorMessage {...defaultProps} onRetry={mockRetry} />);

    const retryButton = screen.getByRole('button', { name: /try again/i });

    expect(retryButton).toHaveClass('hover:bg-red-200', 'transition-colors');
  });
});