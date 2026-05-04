/** Application-wide constants */

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

export const CREDIT_EVALUATION_ENDPOINT = `${API_BASE_URL}/v1/credit-evaluations`;

export const SCORE_THRESHOLDS = {
  HIGH: 80,
  MEDIUM: 60,
} as const;

export const FORM_DEFAULTS = {
  cedula: '',
  montoSolicitado: '',
  tiempoAnios: '',
  salario: '',
} as const;
