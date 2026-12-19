import React, { useId } from 'react';
import { cx } from './cx';

interface FieldProps {
  label: React.ReactNode;
  hint?: React.ReactNode;
  hintTone?: 'muted' | 'brand';
  error?: React.ReactNode;
  /** Leading decorative icon rendered inside the input. */
  icon?: React.ReactNode;
  /** Trailing control (e.g. show-password button) rendered inside the input. */
  trailing?: React.ReactNode;
  className?: string;
  /** A single input/select/textarea element. It receives id + aria wiring. */
  children: React.ReactElement<React.InputHTMLAttributes<HTMLElement>>;
}

/** Label + control + hint/error, with ids wired for assistive tech. */
export function Field({ label, hint, hintTone = 'muted', error, icon, trailing, className, children }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;

  const control = React.cloneElement(children, {
    id: children.props.id ?? id,
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : undefined,
  });

  return (
    <div className={cx('field', className)}>
      <label className="field__label" htmlFor={children.props.id ?? id}>
        {label}
      </label>
      <div className={cx('field__control', !!icon && 'field__control--icon', !!trailing && 'field__control--trailing')}>
        {icon && (
          <span className="field__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        {control}
        {trailing && <span className="field__trailing">{trailing}</span>}
      </div>
      {hint && (
        <div id={hintId} className={cx('field__hint', hintTone === 'brand' && 'field__hint--brand')}>
          {hint}
        </div>
      )}
      {error && (
        <div id={errorId} className="field__error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
