import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEvaluateCredit } from '../../hooks/useEvaluateCredit';
import * as creditApi from '../../api/creditApi';
import type { CreditEvaluationResponse } from '../../types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const validForm = {
  cedula: '1713175071',
  montoSolicitado: '5000',
  tiempoAnios: '3',
  salario: '2000',
};

const apiResponse: CreditEvaluationResponse = {
  evaluationId: 'abc123',
  cedula: '1713175071',
  montoSolicitado: 5000,
  salario: 2000,
  score: 83,
  deudaMensual: 210.5,
  estado: 'APROBADO',
  fechaEvaluacion: '2026-05-04T10:00:00',
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useEvaluateCredit', () => {
  let evaluateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    evaluateSpy = vi.spyOn(creditApi, 'evaluateCredit');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts in idle state with empty history and no errors', () => {
    const { result } = renderHook(() => useEvaluateCredit());

    expect(result.current.status).toBe('idle');
    expect(result.current.latestRecord).toBeNull();
    expect(result.current.history).toHaveLength(0);
    expect(result.current.errorMessages).toHaveLength(0);
  });

  it('transitions to loading while the request is pending', async () => {
    // Never resolves during this check
    evaluateSpy.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useEvaluateCredit());

    act(() => {
      void result.current.submit(validForm);
    });

    expect(result.current.status).toBe('loading');
    expect(result.current.latestRecord).toBeNull();
  });

  it('transitions to success and populates latestRecord on a 2xx response', async () => {
    evaluateSpy.mockResolvedValueOnce(apiResponse);

    const { result } = renderHook(() => useEvaluateCredit());

    await act(async () => {
      await result.current.submit(validForm);
    });

    expect(result.current.status).toBe('success');
    expect(result.current.latestRecord).not.toBeNull();
    expect(result.current.latestRecord?.estado).toBe('APROBADO');
    expect(result.current.latestRecord?.tiempoAnios).toBe(3);
    expect(result.current.latestRecord?.cuotaMensual).toBeCloseTo(138.89, 1);
  });

  it('adds the record to history on success', async () => {
    evaluateSpy.mockResolvedValueOnce(apiResponse);

    const { result } = renderHook(() => useEvaluateCredit());

    await act(async () => {
      await result.current.submit(validForm);
    });

    expect(result.current.history).toHaveLength(1);
    expect(result.current.history[0].evaluationId).toBe('abc123');
  });

  it('prepends new records to history (most recent first)', async () => {
    const secondResponse = { ...apiResponse, evaluationId: 'xyz789', estado: 'RECHAZADO' as const };
    evaluateSpy
      .mockResolvedValueOnce(apiResponse)
      .mockResolvedValueOnce(secondResponse);

    const { result } = renderHook(() => useEvaluateCredit());

    await act(async () => { await result.current.submit(validForm); });
    await act(async () => { await result.current.submit(validForm); });

    expect(result.current.history[0].evaluationId).toBe('xyz789');
    expect(result.current.history[1].evaluationId).toBe('abc123');
  });

  it('transitions to error and sets messages from API violations', async () => {
    evaluateSpy.mockRejectedValueOnce({
      violations: [{ field: 'cedula', message: 'Cédula ecuatoriana inválida' }],
    });

    const { result } = renderHook(() => useEvaluateCredit());

    await act(async () => {
      await result.current.submit(validForm);
    });

    expect(result.current.status).toBe('error');
    expect(result.current.errorMessages).toContain('Cédula ecuatoriana inválida');
  });

  it('sets a generic error message when the API error has no violations', async () => {
    evaluateSpy.mockRejectedValueOnce({});

    const { result } = renderHook(() => useEvaluateCredit());

    await act(async () => {
      await result.current.submit(validForm);
    });

    expect(result.current.status).toBe('error');
    expect(result.current.errorMessages[0]).toMatch(/backend/i);
  });

  it('uses error.detail when available and no violations are present', async () => {
    evaluateSpy.mockRejectedValueOnce({ detail: 'Servicio de riesgo no disponible' });

    const { result } = renderHook(() => useEvaluateCredit());

    await act(async () => {
      await result.current.submit(validForm);
    });

    expect(result.current.errorMessages).toContain('Servicio de riesgo no disponible');
  });

  it('ignores AbortError — status stays loading (no error shown)', async () => {
    const abortError = Object.assign(new Error('Aborted'), { name: 'AbortError' });
    evaluateSpy.mockRejectedValueOnce(abortError);

    const { result } = renderHook(() => useEvaluateCredit());

    await act(async () => {
      await result.current.submit(validForm);
    });

    // AbortError should not transition to error state
    expect(result.current.status).toBe('loading');
    expect(result.current.errorMessages).toHaveLength(0);
  });

  it('reset() returns to idle and clears latestRecord and errors', async () => {
    evaluateSpy.mockRejectedValueOnce({ detail: 'Error' });

    const { result } = renderHook(() => useEvaluateCredit());

    await act(async () => { await result.current.submit(validForm); });
    expect(result.current.status).toBe('error');

    act(() => { result.current.reset(); });

    expect(result.current.status).toBe('idle');
    expect(result.current.latestRecord).toBeNull();
    expect(result.current.errorMessages).toHaveLength(0);
  });

  it('clearHistory() empties the history array without affecting status', async () => {
    evaluateSpy.mockResolvedValueOnce(apiResponse);

    const { result } = renderHook(() => useEvaluateCredit());

    await act(async () => { await result.current.submit(validForm); });
    expect(result.current.history).toHaveLength(1);

    act(() => { result.current.clearHistory(); });

    expect(result.current.history).toHaveLength(0);
    expect(result.current.status).toBe('success'); // status unchanged
  });
});
