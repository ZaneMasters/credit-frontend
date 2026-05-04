import type { EvaluationRecord } from '../types';
import { ScoreMeter } from './ui/ScoreMeter';
import { IconCheck, IconXMark, IconClock } from './icons';
import { formatCurrency, formatDate, shortId } from '../utils/formatters';

interface ResultCardProps {
  record: EvaluationRecord;
}

export function ResultCard({ record }: ResultCardProps) {
  const approved = record.estado === 'APROBADO';
  const statusClass = approved ? 'approved' : 'rejected';

  return (
    <article
      className={`result-card ${statusClass}`}
      aria-label={`Resultado de evaluación: ${record.estado}`}
    >
      {/* Header */}
      <header className="result-header">
        <div className={`result-badge ${statusClass}`} role="status">
          <span className="result-icon">
            {approved ? <IconCheck /> : <IconXMark />}
          </span>
          <span>{record.estado}</span>
        </div>
        <div className="result-id" aria-label={`ID de evaluación: ${record.evaluationId}`}>
          ID: {shortId(record.evaluationId)}
        </div>
      </header>

      {/* Score */}
      <ScoreMeter score={record.score} />

      {/* Data grid */}
      <dl className="result-grid">
        <DataItem label="Cédula" value={record.cedula} mono />
        <DataItem label="Monto Solicitado" value={formatCurrency(record.montoSolicitado)} />
        <DataItem
          label="Plazo"
          value={`${record.tiempoAnios} año${record.tiempoAnios !== 1 ? 's' : ''}`}
        />
        <DataItem label="Salario" value={formatCurrency(record.salario)} />
        <DataItem
          label="Cuota Mensual Est."
          value={formatCurrency(record.cuotaMensual)}
          accent
        />
        <DataItem label="Deuda Mensual Actual" value={formatCurrency(record.deudaMensual)} />
      </dl>

      {/* Footer */}
      <footer className="result-footer">
        <time
          className="result-date"
          dateTime={record.fechaEvaluacion}
          aria-label={`Evaluado el ${formatDate(record.fechaEvaluacion)}`}
        >
          <IconClock />
          {formatDate(record.fechaEvaluacion)}
        </time>
      </footer>
    </article>
  );
}

// ─── Sub-component ────────────────────────────────────────────────────────────

interface DataItemProps {
  label: string;
  value: string;
  accent?: boolean;
  mono?: boolean;
}

function DataItem({ label, value, accent = false, mono = false }: DataItemProps) {
  return (
    <div className="result-item">
      <dt className="result-item-label">{label}</dt>
      <dd className={`result-item-value${accent ? ' accent' : ''}${mono ? ' mono' : ''}`}>
        {value}
      </dd>
    </div>
  );
}
