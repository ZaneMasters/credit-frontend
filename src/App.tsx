import { useCallback, useState } from 'react';
import type { CreditFormValues } from './types';
import { FORM_DEFAULTS } from './constants';
import { useEvaluateCredit } from './hooks/useEvaluateCredit';
import { CreditForm } from './components/CreditForm';
import { ResultCard } from './components/ResultCard';
import { EvaluationHistory } from './components/EvaluationHistory';
import { FeedbackGuard } from './components/feedback';
import { IconBank } from './components/icons';
import './App.css';

export default function App() {
  const [formValues, setFormValues] = useState<CreditFormValues>(FORM_DEFAULTS);
  const { status, latestRecord, history, errorMessages, submit, reset, clearHistory } =
    useEvaluateCredit();

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      void submit(formValues);
    },
    [formValues, submit],
  );

  const handleReset = useCallback(() => {
    setFormValues(FORM_DEFAULTS);
    reset();
  }, [reset]);

  return (
    <div className="app-shell">
      {/* ── Header ────────────────────────────────────────────── */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">
              <IconBank width={20} height={20} />
            </span>
            <span className="brand-name">CreditEval</span>
          </div>
          <p className="brand-tagline">Sistema de Evaluación Crediticia</p>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────────────── */}
      <div className="hero-strip">
        <h1 className="hero-title">Evalúa tu solicitud de crédito</h1>
        <p className="hero-subtitle">
          Obtén una respuesta inmediata basada en tu perfil de riesgo. Ingresa tus datos y conoce
          el resultado en segundos.
        </p>
      </div>

      {/* ── Main ──────────────────────────────────────────────── */}
      <main className="main-content" id="main">
        <div className="two-col">
          <CreditForm
            values={formValues}
            isLoading={status === 'loading'}
            showReset={status !== 'idle'}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onReset={handleReset}
          />

          <div className="result-panel" aria-live="polite" aria-atomic="true">
            <FeedbackGuard
              status={status}
              errorMessages={errorMessages}
              onRetry={handleReset}
            >
              {latestRecord && <ResultCard record={latestRecord} />}
            </FeedbackGuard>
          </div>
        </div>

        <EvaluationHistory records={history} onClear={clearHistory} />
      </main>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="app-footer">
        <p>
          CreditEval © {new Date().getFullYear()} · Conectado a credit-orchestrator en{' '}
          <code>localhost:8080</code>
        </p>
      </footer>
    </div>
  );
}
