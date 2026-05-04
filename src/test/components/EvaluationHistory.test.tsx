import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EvaluationHistory } from '../../components/EvaluationHistory';
import type { EvaluationRecord } from '../../types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

function makeRecord(overrides: Partial<EvaluationRecord> = {}): EvaluationRecord {
  return {
    evaluationId: crypto.randomUUID(),
    cedula: '1713175071',
    montoSolicitado: 5000,
    salario: 2000,
    score: 83,
    deudaMensual: 210.5,
    estado: 'APROBADO',
    fechaEvaluacion: '2026-05-04T10:00:00',
    tiempoAnios: 3,
    cuotaMensual: 138.89,
    ...overrides,
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('EvaluationHistory — visibility', () => {
  it('renders nothing when the records array is empty', () => {
    const { container } = render(<EvaluationHistory records={[]} onClear={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders the section when there is at least one record', () => {
    render(<EvaluationHistory records={[makeRecord()]} onClear={vi.fn()} />);
    expect(screen.getByRole('region', { name: /historial/i })).toBeInTheDocument();
  });
});

describe('EvaluationHistory — content', () => {
  it('shows the correct record count in the heading badge', () => {
    const records = [makeRecord(), makeRecord()];
    render(<EvaluationHistory records={records} onClear={vi.fn()} />);
    expect(screen.getByLabelText('2 evaluaciones')).toBeInTheDocument();
  });

  it('renders one table row per record', () => {
    const records = [makeRecord(), makeRecord(), makeRecord()];
    render(<EvaluationHistory records={records} onClear={vi.fn()} />);
    // 3 data rows (header row is a <thead>, not counted by getByRole rows)
    const rows = screen.getAllByRole('row');
    // 1 header row + 3 data rows
    expect(rows).toHaveLength(4);
  });

  it('shows the cédula for each record', () => {
    render(
      <EvaluationHistory
        records={[makeRecord({ cedula: '1001875424' })]}
        onClear={vi.fn()}
      />,
    );
    expect(screen.getByText('1001875424')).toBeInTheDocument();
  });

  it('shows APROBADO badge for approved records', () => {
    render(<EvaluationHistory records={[makeRecord({ estado: 'APROBADO' })]} onClear={vi.fn()} />);
    expect(screen.getByText('APROBADO')).toBeInTheDocument();
  });

  it('shows RECHAZADO badge for rejected records', () => {
    render(<EvaluationHistory records={[makeRecord({ estado: 'RECHAZADO' })]} onClear={vi.fn()} />);
    expect(screen.getByText('RECHAZADO')).toBeInTheDocument();
  });

  it('renders a <time> element with dateTime attribute per row', () => {
    const records = [makeRecord(), makeRecord()];
    const { container } = render(<EvaluationHistory records={records} onClear={vi.fn()} />);
    const times = container.querySelectorAll('time');
    expect(times).toHaveLength(2);
    times.forEach((t) => expect(t).toHaveAttribute('dateTime'));
  });
});

describe('EvaluationHistory — interactions', () => {
  it('calls onClear when the "Limpiar" button is clicked', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<EvaluationHistory records={[makeRecord()]} onClear={onClear} />);

    await user.click(screen.getByRole('button', { name: /limpiar historial/i }));

    expect(onClear).toHaveBeenCalledOnce();
  });
});

describe('EvaluationHistory — accessibility', () => {
  it('the table has column headers with scope="col"', () => {
    const { container } = render(
      <EvaluationHistory records={[makeRecord()]} onClear={vi.fn()} />,
    );
    const headers = container.querySelectorAll('th[scope="col"]');
    expect(headers.length).toBeGreaterThan(0);
  });

  it('the table has a visually-hidden caption for screen readers', () => {
    const { container } = render(
      <EvaluationHistory records={[makeRecord()]} onClear={vi.fn()} />,
    );
    const caption = container.querySelector('caption');
    expect(caption).toBeInTheDocument();
    expect(caption).toHaveClass('sr-only');
  });
});
