import { useCallback, useReducer, useRef } from 'react';
import type { ApiError, EvaluationRecord, UIStatus } from '../types';
import type { CreditFormValues } from '../types';
import { evaluateCredit } from '../api/creditApi';
import { calcCuotaMensual } from '../utils/formatters';

// ─── State ────────────────────────────────────────────────────────────────────

interface EvaluationState {
  status: UIStatus;
  latestRecord: EvaluationRecord | null;
  history: EvaluationRecord[];
  errorMessages: string[];
}

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS'; payload: EvaluationRecord }
  | { type: 'SUBMIT_ERROR'; payload: string[] }
  | { type: 'RESET' }
  | { type: 'CLEAR_HISTORY' };

// ─── Reducer ──────────────────────────────────────────────────────────────────

function reducer(state: EvaluationState, action: Action): EvaluationState {
  switch (action.type) {
    case 'SUBMIT_START':
      return { ...state, status: 'loading', errorMessages: [], latestRecord: null };
    case 'SUBMIT_SUCCESS':
      return {
        ...state,
        status: 'success',
        latestRecord: action.payload,
        history: [action.payload, ...state.history],
      };
    case 'SUBMIT_ERROR':
      return { ...state, status: 'error', errorMessages: action.payload };
    case 'RESET':
      return { ...state, status: 'idle', latestRecord: null, errorMessages: [] };
    case 'CLEAR_HISTORY':
      return { ...state, history: [] };
    default:
      return state;
  }
}

const initialState: EvaluationState = {
  status: 'idle',
  latestRecord: null,
  history: [],
  errorMessages: [],
};

// ─── Error normalizer ─────────────────────────────────────────────────────────

function extractMessages(error: ApiError): string[] {
  if (error.violations?.length) return error.violations.map((v) => v.message);
  if (error.detail) return [error.detail];
  if (error.title) return [error.title];
  return ['Error al comunicarse con el servidor. Verifique que el backend esté corriendo.'];
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useEvaluateCredit() {
  const [state, dispatch] = useReducer(reducer, initialState);

  /** Ref to the current AbortController so in-flight requests can be cancelled */
  const abortRef = useRef<AbortController | null>(null);

  const submit = useCallback(async (values: CreditFormValues) => {
    // Cancel any previous in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    dispatch({ type: 'SUBMIT_START' });

    const montoSolicitado = parseFloat(values.montoSolicitado);
    const tiempoAnios = parseInt(values.tiempoAnios, 10);
    const salario = parseFloat(values.salario);

    try {
      const data = await evaluateCredit(
        { cedula: values.cedula.trim(), montoSolicitado, salario },
        controller.signal,
      );

      const record: EvaluationRecord = {
        ...data,
        tiempoAnios,
        cuotaMensual: calcCuotaMensual(montoSolicitado, tiempoAnios),
      };

      dispatch({ type: 'SUBMIT_SUCCESS', payload: record });
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') return; // Ignore cancellations
      dispatch({ type: 'SUBMIT_ERROR', payload: extractMessages(err as ApiError) });
    }
  }, []);

  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);
  const clearHistory = useCallback(() => dispatch({ type: 'CLEAR_HISTORY' }), []);

  return { ...state, submit, reset, clearHistory };
}
