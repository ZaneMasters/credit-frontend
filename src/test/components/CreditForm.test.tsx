import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreditForm } from '../../components/CreditForm';

// ─── Default props ─────────────────────────────────────────────────────────────

const defaultValues = {
  cedula: '',
  montoSolicitado: '',
  tiempoAnios: '',
  salario: '',
};

function renderForm(overrides: Partial<Parameters<typeof CreditForm>[0]> = {}) {
  const props = {
    values: defaultValues,
    isLoading: false,
    showReset: false,
    onChange: vi.fn(),
    onSubmit: vi.fn(),
    onReset: vi.fn(),
    ...overrides,
  };
  return { ...render(<CreditForm {...props} />), props };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CreditForm — rendering', () => {
  it('renders all four input fields', () => {
    renderForm();
    expect(screen.getByLabelText(/número de cédula/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/monto solicitado/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/tiempo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/salario mensual/i)).toBeInTheDocument();
  });

  it('renders the submit button with correct label', () => {
    renderForm();
    expect(screen.getByRole('button', { name: /evaluar crédito/i })).toBeInTheDocument();
  });

  it('does NOT render the reset button when showReset is false', () => {
    renderForm({ showReset: false });
    expect(screen.queryByRole('button', { name: /nueva solicitud/i })).not.toBeInTheDocument();
  });

  it('renders the reset button when showReset is true', () => {
    renderForm({ showReset: true });
    expect(screen.getByRole('button', { name: /nueva solicitud/i })).toBeInTheDocument();
  });
});

describe('CreditForm — loading state', () => {
  it('disables the submit button while loading', () => {
    renderForm({ isLoading: true });
    expect(screen.getByRole('button', { name: /evaluando/i })).toBeDisabled();
  });

  it('shows "Evaluando…" text while loading', () => {
    renderForm({ isLoading: true });
    expect(screen.getByRole('button', { name: /evaluando/i })).toBeInTheDocument();
  });

  it('marks the submit button as aria-busy while loading', () => {
    renderForm({ isLoading: true });
    expect(screen.getByRole('button', { name: /evaluando/i })).toHaveAttribute('aria-busy', 'true');
  });
});

describe('CreditForm — interactions', () => {
  it('calls onChange when the user types in the cédula field', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderForm({ onChange });

    await user.type(screen.getByLabelText(/número de cédula/i), '1');

    expect(onChange).toHaveBeenCalled();
  });

  it('calls onSubmit when the form is submitted', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    renderForm({ onSubmit });

    await user.click(screen.getByRole('button', { name: /evaluar crédito/i }));

    expect(onSubmit).toHaveBeenCalled();
  });

  it('calls onReset when the reset button is clicked', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    renderForm({ showReset: true, onReset });

    await user.click(screen.getByRole('button', { name: /nueva solicitud/i }));

    expect(onReset).toHaveBeenCalled();
  });
});

describe('CreditForm — cuota preview', () => {
  it('shows the estimated cuota when monto and tiempo are filled', () => {
    renderForm({
      values: { ...defaultValues, montoSolicitado: '5000', tiempoAnios: '3' },
    });
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/cuota mensual estimada/i);
  });

  it('does NOT show the cuota preview when fields are empty', () => {
    renderForm();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('does NOT show the cuota preview when tiempoAnios is 0', () => {
    renderForm({
      values: { ...defaultValues, montoSolicitado: '5000', tiempoAnios: '0' },
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('CreditForm — accessibility', () => {
  it('each input has an accessible label', () => {
    renderForm();
    // getByLabelText throws if the association is broken — this validates for=id pairing
    expect(screen.getByLabelText(/cédula/i)).toBeVisible();
    expect(screen.getByLabelText(/monto solicitado/i)).toBeVisible();
    expect(screen.getByLabelText(/tiempo/i)).toBeVisible();
    expect(screen.getByLabelText(/salario mensual/i)).toBeVisible();
  });

  it('the cédula input limits to 10 characters', () => {
    renderForm();
    expect(screen.getByLabelText(/cédula/i)).toHaveAttribute('maxlength', '10');
  });
});
