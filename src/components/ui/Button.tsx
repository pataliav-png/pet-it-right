import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { cx } from './cx';

export type ButtonVariant = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Square, icon-only button. Requires an aria-label. */
  iconOnly?: boolean;
  block?: boolean;
  /** Trailing round arrow chip (premium CTA style). */
  arrow?: boolean;
  className?: string;
  children?: React.ReactNode;
}

type ButtonAsButton = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & { href?: undefined };

type ButtonAsLink = BaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export function buttonClassName({
  variant = 'primary',
  size = 'md',
  iconOnly,
  block,
  arrow,
  className,
}: Pick<BaseProps, 'variant' | 'size' | 'iconOnly' | 'block' | 'arrow' | 'className'>) {
  return cx(
    `btn-${variant}`,
    arrow && 'btn--arrow',
    size !== 'md' && `btn--${size}`,
    iconOnly && 'btn--icon',
    block && 'btn--block',
    className
  );
}

export function ArrowChip({ external }: { external?: boolean }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <span className="btn__chip" aria-hidden="true">
      <Icon size={16} />
    </span>
  );
}

export const Button = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(props, ref) {
    const { variant, size, iconOnly, block, arrow, className, children, ...rest } = props;
    const classes = buttonClassName({ variant, size, iconOnly, block, arrow, className });

    if (rest.href !== undefined) {
      const anchorProps = rest as React.AnchorHTMLAttributes<HTMLAnchorElement>;
      const isExternal = anchorProps.target === '_blank';
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          {...anchorProps}
          className={classes}
          rel={isExternal ? 'noopener noreferrer' : anchorProps.rel}
        >
          {children}
          {arrow && <ArrowChip external={isExternal} />}
        </a>
      );
    }

    const buttonProps = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        {...buttonProps}
        type={buttonProps.type ?? 'button'}
        className={classes}
      >
        {children}
        {arrow && <ArrowChip />}
      </button>
    );
  }
);
