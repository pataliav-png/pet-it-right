import { cx } from './cx';

interface MeterProps {
  label: string;
  value: number;
  max?: number;
  caption?: string;
  tone?: 'brand' | 'accent' | 'highlight';
  className?: string;
}

/** Labelled score bar, e.g. "Caring 7/10". */
export function Meter({ label, value, max = 10, caption, tone = 'brand', className }: MeterProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cx('meter-box', className)}>
      <div className="meter__head">
        <span>{label}</span>
        <span>
          {value}/{max}
        </span>
      </div>
      <div
        className="meter-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={caption ? `${value} of ${max}, ${caption}` : `${value} of ${max}`}
      >
        <div className={cx('meter-fill', `meter-fill--${tone}`)} style={{ width: `${pct}%` }} />
      </div>
      {caption && <div className="meter__caption">{caption}</div>}
    </div>
  );
}
