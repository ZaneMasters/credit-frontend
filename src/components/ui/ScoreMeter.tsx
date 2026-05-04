import { scoreColor } from '../../utils/formatters';

interface ScoreMeterProps {
  score: number;
}

export function ScoreMeter({ score }: ScoreMeterProps) {
  const color = scoreColor(score);
  const pct = Math.min(100, Math.max(0, score));

  return (
    <div className="score-meter" role="group" aria-label={`Score de riesgo: ${score} de 100`}>
      <div className="score-label" aria-hidden="true">Score de Riesgo</div>
      <div
        className="score-bar-bg"
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Score: ${score}`}
      >
        <div
          className="score-bar-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="score-value" style={{ color }}>{score}/100</div>
    </div>
  );
}
