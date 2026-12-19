import React from 'react';
import { cx } from './cx';

interface SectionHeaderProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  size?: 'md' | 'lg';
  id?: string;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
  as: Heading = 'h2',
  size = 'lg',
  id,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cx('section-header', className)}>
      <div className="section-header__text">
        {eyebrow && <span className="section-header__eyebrow">{eyebrow}</span>}
        <Heading id={id} className={cx('section-header__title', `section-header__title--${size}`)}>
          {title}
        </Heading>
        {description && <p className="section-header__description">{description}</p>}
      </div>
      {actions && <div className="section-header__actions">{actions}</div>}
    </div>
  );
}
