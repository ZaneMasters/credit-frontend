import type { UIStatus } from '../../types';
import { IconBank, IconXMark } from '../icons';

// ─── Empty ─────────────────────────────────────────────────────────────────────

export function EmptyState() {
  return (
    <div className="empty-state glass" aria-label="Sin evaluación activa">
      <div className="empty-icon">
        <IconBank width={36} height={36} />
      </div>
      <h3>Awaiting Evaluation</h3>
      <p>
        Completa el formulario y haz clic en <strong>Evaluar Crédito</strong> para ver el
        resultado.
      </p>
    </div>
  );
}

// ─── Loading ──────────────────────────────────────────────────────────────────

export function LoadingState() {
  return (
    <div className="loading-state glass" role="status" aria-live="polite" aria-label="Evaluando solicitud">
      <div className="loading-pulse" aria-hidden="true">
        <div className="pulse-ring" />
        <div className="pulse-ring delay-1" />
        <div className="pulse-ring delay-2" />
      </div>
      <p className="loading-text">Consultando servicios de riesgo…</p>
      <span className="loading-sub">Esto puede tardar hasta 3 segundos</span>
    </div>
  );
}

// ─── Error ────────────────────────────────────────────────────────────────────

interface ErrorStateProps {
  messages: string[];
  onRetry: () => void;
}

export function ErrorState({ messages, onRetry }: ErrorStateProps) {
  return (
    <div className="error-state glass" role="alert" aria-atomic="true">
      <div className="error-icon" aria-hidden="true">
        <IconXMark width={28} height={28} />
      </div>
      <h3>Error en la evaluación</h3>
      <ul className="error-list">
        {messages.map((msg, i) => (
          // eslint-disable-next-line react/no-array-index-key -- messages are static per error
          <li key={i}>{msg}</li>
        ))}
      </ul>
      <button id="btn-retry" className="btn-ghost" onClick={onRetry}>
        Intentar de nuevo
      </button>
    </div>
  );
}

// ─── Guard helper ─────────────────────────────────────────────────────────────

/** Returns the appropriate feedback state component based on UIStatus */
export function FeedbackGuard({
  status,
  errorMessages,
  onRetry,
  children,
}: {
  status: UIStatus;
  errorMessages: string[];
  onRetry: () => void;
  children: React.ReactNode;
}) {
  if (status === 'idle') return <EmptyState />;
  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState messages={errorMessages} onRetry={onRetry} />;
  return <>{children}</>;
}
