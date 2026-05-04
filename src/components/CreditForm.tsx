import { useId } from 'react';
import type { CreditFormValues } from '../types';
import { FORM_DEFAULTS } from '../constants';
import { calcCuotaMensual, formatCurrency } from '../utils/formatters';

interface CreditFormProps {
  values: CreditFormValues;
  isLoading: boolean;
  showReset: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
}

export function CreditForm({
  values,
  isLoading,
  showReset,
  onChange,
  onSubmit,
  onReset,
}: CreditFormProps) {
  // useId generates stable, unique IDs for label-input associations
  const baseId = useId();
  const id = (field: string) => `${baseId}-${field}`;

  const monto = parseFloat(values.montoSolicitado);
  const anios = parseInt(values.tiempoAnios, 10);
  const cuotaPreview =
    values.montoSolicitado && values.tiempoAnios && anios > 0
      ? calcCuotaMensual(monto, anios)
      : null;

  return (
    <section className="form-panel glass" aria-label="Formulario de solicitud de crédito">
      <h2 className="panel-title">Solicitud de Crédito</h2>
      <p className="panel-subtitle" id={`${baseId}-desc`}>
        Completa todos los campos para evaluar tu solicitud
      </p>

      <form
        id="credit-form"
        onSubmit={onSubmit}
        aria-describedby={`${baseId}-desc`}
        noValidate
      >
        {/* Cédula */}
        <div className="field-group">
          <label htmlFor={id('cedula')} className="field-label">
            Número de Cédula
          </label>
          <input
            id={id('cedula')}
            name="cedula"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            className="field-input"
            placeholder={FORM_DEFAULTS.cedula || '1713175071'}
            value={values.cedula}
            onChange={onChange}
            required
            autoComplete="off"
            aria-required="true"
            aria-describedby={`${id('cedula')}-hint`}
          />
          <span id={`${id('cedula')}-hint`} className="field-hint">
            10 dígitos · Cédula ecuatoriana válida
          </span>
        </div>

        {/* Monto + Tiempo */}
        <div className="form-row">
          <div className="field-group">
            <label htmlFor={id('monto')} className="field-label">
              Monto Solicitado (USD)
            </label>
            <input
              id={id('monto')}
              name="montoSolicitado"
              type="number"
              min="1"
              step="0.01"
              className="field-input"
              placeholder="5000.00"
              value={values.montoSolicitado}
              onChange={onChange}
              required
              aria-required="true"
            />
          </div>

          <div className="field-group">
            <label htmlFor={id('tiempo')} className="field-label">
              Tiempo (años)
            </label>
            <input
              id={id('tiempo')}
              name="tiempoAnios"
              type="number"
              min="1"
              max="30"
              step="1"
              className="field-input"
              placeholder="3"
              value={values.tiempoAnios}
              onChange={onChange}
              required
              aria-required="true"
            />
          </div>
        </div>

        {/* Salario */}
        <div className="field-group">
          <label htmlFor={id('salario')} className="field-label">
            Salario Mensual (USD)
          </label>
          <input
            id={id('salario')}
            name="salario"
            type="number"
            min="1"
            step="0.01"
            className="field-input"
            placeholder="2000.00"
            value={values.salario}
            onChange={onChange}
            required
            aria-required="true"
            aria-describedby={`${id('salario')}-hint`}
          />
          <span id={`${id('salario')}-hint`} className="field-hint">
            Se aprueba si (deuda + monto) &lt; salario × 40%
          </span>
        </div>

        {/* Cuota preview */}
        {cuotaPreview !== null && (
          <div className="preview-cuota" role="status" aria-live="polite">
            <span>Cuota mensual estimada:</span>
            <strong>{formatCurrency(cuotaPreview)}</strong>
          </div>
        )}

        <div className="form-actions">
          <button
            id="btn-submit"
            type="submit"
            className="btn-primary"
            disabled={isLoading}
            aria-busy={isLoading}
          >
            {isLoading ? (
              <>
                <span className="spinner" role="status" aria-label="Cargando" />
                Evaluando…
              </>
            ) : (
              'Evaluar Crédito'
            )}
          </button>

          {showReset && (
            <button
              id="btn-reset"
              type="button"
              className="btn-ghost"
              onClick={onReset}
            >
              Nueva Solicitud
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
