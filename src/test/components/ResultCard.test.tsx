import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ResultCard } from '../../components/ResultCard';
import type { EvaluationRecord } from '../../types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const baseRecord: EvaluationRecord = {
  evaluationId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  cedula: '1713175071',
  montoSolicitado: 5000,
  salario: 2000,
  score: 83,
  deudaMensual: 210.5,
  estado: 'APROBADO',
  fechaEvaluacion: '2026-05-04T10:00:00',
  tiempoAnios: 3,
  cuotaMensual: 138.89,
};

const rejectedRecord: EvaluationRecord = {
  ...baseRecord,
  estado: 'RECHAZADO',
  score: 45,
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('ResultCard — APROBADO', () => {
  it('displays the APROBADO badge', () => {
    render(<ResultCard record={baseRecord} />);
    expect(screen.getByRole('status')).toHaveTextContent('APROBADO');
  });

  it('applies the "approved" CSS class to the article', () => {
    const { container } = render(<ResultCard record={baseRecord} />);
    expect(container.querySelector('article')).toHaveClass('approved');
  });

  it('shows the score value', () => {
    render(<ResultCard record={baseRecord} />);
    expect(screen.getByText('83/100')).toBeInTheDocument();
  });

  it('shows a truncated evaluation ID', () => {
    render(<ResultCard record={baseRecord} />);
    expect(screen.getByText(/3fa85f64…/)).toBeInTheDocument();
  });

  it('renders the plazo field correctly for plural', () => {
    render(<ResultCard record={baseRecord} />);
    expect(screen.getByText('3 años')).toBeInTheDocument();
  });

  it('renders the plazo field correctly for singular', () => {
    render(<ResultCard record={{ ...baseRecord, tiempoAnios: 1 }} />);
    expect(screen.getByText('1 año')).toBeInTheDocument();
  });

  it('renders the cédula in a <dd>', () => {
    render(<ResultCard record={baseRecord} />);
    expect(screen.getByText('1713175071')).toBeInTheDocument();
  });

  it('renders a <time> element with the correct dateTime attribute', () => {
    const { container } = render(<ResultCard record={baseRecord} />);
    const time = container.querySelector('time');
    expect(time).toHaveAttribute('dateTime', '2026-05-04T10:00:00');
  });
});

describe('ResultCard — RECHAZADO', () => {
  it('displays the RECHAZADO badge', () => {
    render(<ResultCard record={rejectedRecord} />);
    expect(screen.getByRole('status')).toHaveTextContent('RECHAZADO');
  });

  it('applies the "rejected" CSS class to the article', () => {
    const { container } = render(<ResultCard record={rejectedRecord} />);
    expect(container.querySelector('article')).toHaveClass('rejected');
  });

  it('shows the correct (low) score', () => {
    render(<ResultCard record={rejectedRecord} />);
    expect(screen.getByText('45/100')).toBeInTheDocument();
  });
});

describe('ResultCard — data labels', () => {
  it('shows all expected data labels', () => {
    render(<ResultCard record={baseRecord} />);
    const labels = ['Cédula', 'Monto Solicitado', 'Plazo', 'Salario', 'Cuota Mensual Est.', 'Deuda Mensual Actual'];
    labels.forEach((label) => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });
});

describe('ResultCard — accessibility', () => {
  it('the article has an aria-label describing the result', () => {
    const { container } = render(<ResultCard record={baseRecord} />);
    expect(container.querySelector('article')).toHaveAttribute(
      'aria-label',
      'Resultado de evaluación: APROBADO',
    );
  });

  it('uses semantic dl/dt/dd for data items', () => {
    const { container } = render(<ResultCard record={baseRecord} />);
    expect(container.querySelector('dl')).toBeInTheDocument();
    expect(container.querySelectorAll('dt').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('dd').length).toBeGreaterThan(0);
  });
});
