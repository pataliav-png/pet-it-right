import React from 'react';
import { cx } from './cx';

export type CardTone = 'default' | 'muted' | 'success' | 'warning' | 'danger';

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article' | 'section' | 'aside' | 'li';
  tone?: CardTone;
  padding?: 'sm' | 'md' | 'lg';
  raised?: boolean;
  interactive?: boolean;
}

export function Card({
  as: Tag = 'div',
  tone = 'default',
  padding = 'md',
  raised = false,
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Tag
      {...rest}
      className={cx(
        'card',
        `card--pad-${padding}`,
        tone !== 'default' && `card--${tone}`,
        raised && 'card--raised',
        interactive && 'card--interactive',
        className
      )}
    >
      {children}
    </Tag>
  );
}

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h2' | 'h3' | 'h4';
}

export function CardTitle({ as: Tag = 'h3', className, children, ...rest }: CardTitleProps) {
  return (
    <Tag {...rest} className={cx('card__title', className)}>
      {children}
    </Tag>
  );
}
