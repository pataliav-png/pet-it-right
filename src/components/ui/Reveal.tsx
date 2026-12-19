import React, { useEffect, useRef, useState } from 'react';
import { cx } from './cx';

interface RevealProps {
  as?: 'div' | 'section' | 'li' | 'article';
  delay?: number;
  className?: string;
  children: React.ReactNode;
  [key: `aria-${string}`]: string | undefined;
  id?: string;
}

/** Fades and lifts content in when it scrolls into view. No-op with reduced motion (handled in CSS). */
export function Reveal({ as = 'div', delay = 0, className, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as as React.ElementType;
  return (
    <Tag
      ref={ref}
      className={cx('reveal', visible && 'is-visible', className)}
      style={delay ? ({ '--reveal-delay': `${delay}ms` } as React.CSSProperties) : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
