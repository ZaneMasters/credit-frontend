import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatDate,
  calcCuotaMensual,
  shortId,
  scoreColor,
} from '../../utils/formatters';

// ─── formatCurrency ────────────────────────────────────────────────────────────

describe('formatCurrency', () => {
  it('formats a positive integer as USD with 2 decimal places', () => {
    expect(formatCurrency(1000)).toBe('$1.000,00');
  });

  it('formats a decimal value correctly', () => {
    expect(formatCurrency(138.89)).toContain('138');
    expect(formatCurrency(138.89)).toContain('89');
  });

  it('formats zero as $0.00', () => {
    expect(formatCurrency(0)).toMatch(/\$\s?0[.,]00/);
  });

  it('formats large values without truncation', () => {
    const result = formatCurrency(1_000_000);
    expect(result).toContain('1');
    expect(result).toContain('000');
  });
});

// ─── formatDate ───────────────────────────────────────────────────────────────

describe('formatDate', () => {
  it('returns a non-empty string for a valid ISO date', () => {
    const result = formatDate('2026-05-04T10:30:00');
    expect(result.length).toBeGreaterThan(0);
  });

  it('contains the year of the given date', () => {
    const result = formatDate('2026-01-15T08:00:00');
    expect(result).toContain('2026');
  });

  it('handles different valid ISO strings without throwing', () => {
    expect(() => formatDate('2025-12-31T23:59:59')).not.toThrow();
  });
});

// ─── calcCuotaMensual ─────────────────────────────────────────────────────────

describe('calcCuotaMensual', () => {
  it('divides monto by (anios * 12)', () => {
    // 5000 / (3 * 12) = 5000 / 36 ≈ 138.89
    expect(calcCuotaMensual(5000, 3)).toBeCloseTo(138.89, 1);
  });

  it('returns 0 when anios is 0 (avoids division by zero)', () => {
    expect(calcCuotaMensual(5000, 0)).toBe(0);
  });

  it('returns 0 when anios is negative', () => {
    expect(calcCuotaMensual(5000, -1)).toBe(0);
  });

  it('is exact for a simple case: 1200 / (1 * 12) = 100', () => {
    expect(calcCuotaMensual(1200, 1)).toBe(100);
  });

  it('handles zero monto correctly', () => {
    expect(calcCuotaMensual(0, 5)).toBe(0);
  });
});

// ─── shortId ──────────────────────────────────────────────────────────────────

describe('shortId', () => {
  const uuid = '3fa85f64-5717-4562-b3fc-2c963f66afa6';

  it('returns only the first 8 characters followed by ellipsis', () => {
    expect(shortId(uuid)).toBe('3fa85f64…');
  });

  it('result is always 9 characters (8 hex + ellipsis)', () => {
    expect([...shortId(uuid)].length).toBe(9);
  });
});

// ─── scoreColor ───────────────────────────────────────────────────────────────

describe('scoreColor', () => {
  it('returns green (#10b981) for score > 80', () => {
    expect(scoreColor(81)).toBe('#10b981');
    expect(scoreColor(100)).toBe('#10b981');
  });

  it('returns amber (#f59e0b) for score between 61 and 80', () => {
    expect(scoreColor(61)).toBe('#f59e0b');
    expect(scoreColor(80)).toBe('#f59e0b');
  });

  it('returns red (#ef4444) for score <= 60', () => {
    expect(scoreColor(60)).toBe('#ef4444');
    expect(scoreColor(0)).toBe('#ef4444');
  });
});
