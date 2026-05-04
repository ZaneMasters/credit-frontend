import type { ApiError } from '../types';
import { CREDIT_EVALUATION_ENDPOINT } from '../constants';
import type { CreditEvaluationRequest, CreditEvaluationResponse } from '../types';

/**
 * Throws an `ApiError` on non-2xx responses so the caller can handle
 * validation violations, 502 gateway errors, and network failures uniformly.
 */
export async function evaluateCredit(
  payload: CreditEvaluationRequest,
  signal?: AbortSignal,
): Promise<CreditEvaluationResponse> {
  const response = await fetch(CREDIT_EVALUATION_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    let errorBody: ApiError = {};
    try {
      errorBody = (await response.json()) as ApiError;
    } catch {
      // Non-JSON error body — surface a generic message
    }
    throw errorBody;
  }

  return response.json() as Promise<CreditEvaluationResponse>;
}
