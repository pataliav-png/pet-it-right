import React from 'react';
import { cx } from './cx';

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

interface ChipProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  selected?: boolean;
  size?: 'sm' | 'md';
}

/** Selectable pill (filters, quiz options). Announces its pressed state. */
export function Chip({ selected = false, size = 'md', className, children, ...rest }: ChipProps) {
  return (
    <button
      {...rest}
      type="button"
      aria-pressed={selected}
      className={cx('option-pill', size === 'sm' && 'option-pill--sm', selected && 'selected', className)}
    >
      {children}
    </button>
  );
}

interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

/** Static, non-interactive label. */
export function Tag({ tone = 'neutral', className, children, ...rest }: TagProps) {
  return (
    <span {...rest} className={cx('tag', tone !== 'neutral' && `tag--${tone}`, className)}>
      {children}
    </span>
  );
}
