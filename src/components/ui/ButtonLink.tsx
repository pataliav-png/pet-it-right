import { Link, LinkProps } from 'react-router';
import { ArrowChip, buttonClassName, ButtonSize, ButtonVariant } from './Button';

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  /** Trailing round arrow chip (premium CTA style). */
  arrow?: boolean;
}

/** In-app navigation styled as a button. */
export function ButtonLink({ variant, size, block, arrow, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link {...rest} className={buttonClassName({ variant, size, block, arrow, className: className as string })}>
      {children}
      {arrow && <ArrowChip />}
    </Link>
  );
}
