export type EvaluationStatus = 'APROBADO' | 'RECHAZADO';
export type UIStatus = 'idle' | 'loading' | 'success' | 'error';

// ─── API DTOs ─────────────────────────────────────────────────────────────────

export interface CreditEvaluationRequest {
  cedula: string;
  montoSolicitado: number;
  salario: number;
}

export interface CreditEvaluationResponse {
  evaluationId: string;
  cedula: string;
  montoSolicitado: number;
  salario: number;
  score: number;
  deudaMensual: number;
  estado: EvaluationStatus;
  fechaEvaluacion: string;
}

export interface ApiViolation {
  field: string;
  message: string;
}

export interface ApiError {
  title?: string;
  status?: number;
  detail?: string;
  violations?: ApiViolation[];
}

// ─── Form ─────────────────────────────────────────────────────────────────────

export interface CreditFormValues {
  cedula: string;
  montoSolicitado: string;
  tiempoAnios: string;
  salario: string;
}

// ─── Domain ───────────────────────────────────────────────────────────────────

/** CreditEvaluationResponse enriched with frontend-computed fields */
export interface EvaluationRecord extends CreditEvaluationResponse {
  /** Plazo ingresado por el usuario (solo frontend) */
  tiempoAnios: number;
  /** montoSolicitado / (tiempoAnios * 12) */
  cuotaMensual: number;
}
