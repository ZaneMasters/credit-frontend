import type { EvaluationRecord } from '../types';
import { IconCheck, IconXMark, IconTrash } from './icons';
import { formatCurrency, formatDate, scoreColor } from '../utils/formatters';

interface EvaluationHistoryProps {
  records: EvaluationRecord[];
  onClear: () => void;
}

export function EvaluationHistory({ records, onClear }: EvaluationHistoryProps) {
  if (records.length === 0) return null;

  return (
    <section className="history-section" aria-labelledby="history-heading">
      <div className="history-header">
        <h2 id="history-heading" className="history-title">
          <span className="history-count" aria-label={`${records.length} evaluaciones`}>
            {records.length}
          </span>
          Evaluaciones Realizadas
        </h2>
        <button
          id="btn-clear-history"
          className="btn-ghost"
          onClick={onClear}
          aria-label="Limpiar historial de evaluaciones"
        >
          <IconTrash width={16} height={16} />
          Limpiar
        </button>
      </div>

      <div className="table-wrapper" role="region" aria-label="Historial de evaluaciones" tabIndex={0}>
        <table className="eval-table">
          <caption className="sr-only">
            Historial de las últimas {records.length} evaluaciones crediticias
          </caption>
          <thead>
            <tr>
              <th scope="col">Estado</th>
              <th scope="col">Cédula</th>
              <th scope="col">Monto</th>
              <th scope="col">Plazo</th>
              <th scope="col">Salario</th>
              <th scope="col">Score</th>
              <th scope="col">Deuda Mensual</th>
              <th scope="col">Cuota Est.</th>
              <th scope="col">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <HistoryRow key={record.evaluationId} record={record} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ─── Row sub-component ────────────────────────────────────────────────────────

function HistoryRow({ record }: { record: EvaluationRecord }) {
  const approved = record.estado === 'APROBADO';
  const color = scoreColor(record.score);

  return (
    <tr className={approved ? 'row-approved' : 'row-rejected'}>
      <td>
        <span className={`badge-sm ${approved ? 'approved' : 'rejected'}`}>
          {approved ? <IconCheck width={12} height={12} /> : <IconXMark width={12} height={12} />}
          {record.estado}
        </span>
      </td>
      <td className="mono">{record.cedula}</td>
      <td>{formatCurrency(record.montoSolicitado)}</td>
      <td>{record.tiempoAnios} a.</td>
      <td>{formatCurrency(record.salario)}</td>
      <td>
        <span
          className="score-chip"
          style={{
            background: `${color}22`,
            color,
          }}
        >
          {record.score}
        </span>
      </td>
      <td>{formatCurrency(record.deudaMensual)}</td>
      <td>{formatCurrency(record.cuotaMensual)}</td>
      <td className="date-cell">
        <time dateTime={record.fechaEvaluacion}>{formatDate(record.fechaEvaluacion)}</time>
      </td>
    </tr>
  );
}
