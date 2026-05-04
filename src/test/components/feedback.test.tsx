import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmptyState, LoadingState, ErrorState, FeedbackGuard } from '../../components/feedback';

// ─── EmptyState ───────────────────────────────────────────────────────────────

describe('EmptyState', () => {
  it('renders the "Awaiting Evaluation" heading', () => {
    render(<EmptyState />);
    expect(screen.getByRole('heading', { name: /awaiting evaluation/i })).toBeInTheDocument();
  });

  it('has an aria-label for screen readers', () => {
    const { container } = render(<EmptyState />);
    expect(container.firstChild).toHaveAttribute('aria-label', 'Sin evaluación activa');
  });
});

// ─── LoadingState ─────────────────────────────────────────────────────────────

describe('LoadingState', () => {
  it('has role="status" for non-intrusive live region announcement', () => {
    render(<LoadingState />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows the loading message', () => {
    render(<LoadingState />);
    expect(screen.getByText(/consultando servicios de riesgo/i)).toBeInTheDocument();
  });

  it('informs the user about expected wait time', () => {
    render(<LoadingState />);
    expect(screen.getByText(/hasta 3 segundos/i)).toBeInTheDocument();
  });
});

// ─── ErrorState ───────────────────────────────────────────────────────────────

describe('ErrorState', () => {
  const messages = ['Cédula ecuatoriana inválida', 'Error de conexión'];
  const onRetry = vi.fn();

  it('has role="alert" so screen readers announce it immediately', () => {
    render(<ErrorState messages={messages} onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('renders all error messages as list items', () => {
    render(<ErrorState messages={messages} onRetry={onRetry} />);
    expect(screen.getByText('Cédula ecuatoriana inválida')).toBeInTheDocument();
    expect(screen.getByText('Error de conexión')).toBeInTheDocument();
  });

  it('renders the "Intentar de nuevo" button', () => {
    render(<ErrorState messages={messages} onRetry={onRetry} />);
    expect(screen.getByRole('button', { name: /intentar de nuevo/i })).toBeInTheDocument();
  });

  it('calls onRetry when the button is clicked', async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    render(<ErrorState messages={['Error']} onRetry={retry} />);

    await user.click(screen.getByRole('button', { name: /intentar de nuevo/i }));

    expect(retry).toHaveBeenCalledOnce();
  });
});

// ─── FeedbackGuard ────────────────────────────────────────────────────────────

describe('FeedbackGuard', () => {
  const noop = vi.fn();

  it('renders EmptyState when status is "idle"', () => {
    render(
      <FeedbackGuard status="idle" errorMessages={[]} onRetry={noop}>
        <div>Content</div>
      </FeedbackGuard>,
    );
    expect(screen.getByRole('heading', { name: /awaiting evaluation/i })).toBeInTheDocument();
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('renders LoadingState when status is "loading"', () => {
    render(
      <FeedbackGuard status="loading" errorMessages={[]} onRetry={noop}>
        <div>Content</div>
      </FeedbackGuard>,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('renders ErrorState when status is "error"', () => {
    render(
      <FeedbackGuard status="error" errorMessages={['Algo falló']} onRetry={noop}>
        <div>Content</div>
      </FeedbackGuard>,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Algo falló')).toBeInTheDocument();
    expect(screen.queryByText('Content')).not.toBeInTheDocument();
  });

  it('renders children when status is "success"', () => {
    render(
      <FeedbackGuard status="success" errorMessages={[]} onRetry={noop}>
        <div>Content</div>
      </FeedbackGuard>,
    );
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});
