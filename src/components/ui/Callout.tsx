import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cx } from './cx';

export type CalloutTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

const ICONS: Record<CalloutTone, React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertOctagon,
  neutral: Info,
};

interface CalloutProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: CalloutTone;
  title?: React.ReactNode;
  /** Pass false to hide the icon, or a node to override it. */
  icon?: React.ReactNode | false;
}

export function Callout({ tone = 'info', title, icon, className, children, role, ...rest }: CalloutProps) {
  const Icon = ICONS[tone];
  const resolvedRole = role ?? (tone === 'danger' ? 'alert' : undefined);
  return (
    <div {...rest} role={resolvedRole} className={cx('callout', `callout--${tone}`, className)}>
      {icon === false ? null : icon ?? <Icon size={16} aria-hidden />}
      <div className="callout__body">
        {title && <strong className="callout__title">{title}</strong>}
        {children}
      </div>
    </div>
  );
}
