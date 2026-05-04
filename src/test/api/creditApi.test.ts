import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { evaluateCredit } from '../../api/creditApi';
import type { CreditEvaluationResponse } from '../../types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const mockRequest = {
  cedula: '1713175071',
  montoSolicitado: 5000,
  salario: 2000,
};

const mockResponse: CreditEvaluationResponse = {
  evaluationId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  cedula: '1713175071',
  montoSolicitado: 5000,
  salario: 2000,
  score: 83,
  deudaMensual: 210.5,
  estado: 'APROBADO',
  fechaEvaluacion: '2026-05-04T10:00:00',
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('evaluateCredit', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls fetch with the correct endpoint, method, and headers', async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(mockResponse), { status: 201 }),
    );

    await evaluateCredit(mockRequest);

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/v1/credit-evaluations');
    expect(options.method).toBe('POST');
    expect((options.headers as Record<string, string>)['Content-Type']).toBe('application/json');
  });

  it('sends the serialized payload as the request body', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify(mockResponse), { status: 201 }),
    );

    await evaluateCredit(mockRequest);

    const body = vi.mocked(fetch).mock.calls[0][1]?.body as string;
    expect(JSON.parse(body)).toEqual(mockRequest);
  });

  it('returns the parsed JSON response on 201', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify(mockResponse), { status: 201 }),
    );

    const result = await evaluateCredit(mockRequest);
    expect(result).toEqual(mockResponse);
  });

  it('throws an ApiError object on 400 with violation details', async () => {
    const errorBody = {
      title: 'Constraint Violation',
      status: 400,
      violations: [{ field: 'cedula', message: 'Cédula ecuatoriana inválida' }],
    };
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify(errorBody), { status: 400 }),
    );

    await expect(evaluateCredit(mockRequest)).rejects.toMatchObject({
      title: 'Constraint Violation',
      violations: [{ field: 'cedula' }],
    });
  });

  it('throws an empty object when the error response has no JSON body', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response('Bad Gateway', { status: 502 }),
    );

    await expect(evaluateCredit(mockRequest)).rejects.toEqual({});
  });

  it('propagates AbortError when the signal is aborted', async () => {
    const controller = new AbortController();
    vi.mocked(fetch).mockImplementationOnce(() => {
      controller.abort();
      return Promise.reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
    });

    await expect(evaluateCredit(mockRequest, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
  });
});
