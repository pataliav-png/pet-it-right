import React, { useEffect, useId, useRef, useState } from 'react';
import { cx } from './cx';

interface PopoverProps {
  /** Renders the trigger; spread the given props onto a <button>. */
  trigger: (props: {
    'aria-expanded': boolean;
    'aria-controls': string;
    onClick: () => void;
    ref: React.Ref<HTMLButtonElement>;
  }) => React.ReactNode;
  align?: 'start' | 'end';
  className?: string;
  /** Close whenever this value changes (e.g. the current route). */
  closeKey?: unknown;
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
}

/**
 * Disclosure-style dropdown: toggles on click, closes on outside click,
 * Escape (returning focus to the trigger), and when `closeKey` changes.
 */
export function Popover({ trigger, align = 'start', className, closeKey, children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    setOpen(false);
  }, [closeKey]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (next && !rootRef.current?.contains(next)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    rootRef.current?.addEventListener('focusout', onFocusOut);
    const root = rootRef.current;
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      root?.removeEventListener('focusout', onFocusOut);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cx('popover', className)}>
      {trigger({
        'aria-expanded': open,
        'aria-controls': id,
        onClick: () => setOpen((v) => !v),
        ref: triggerRef,
      })}
      <div id={id} className={cx('popover__panel', `popover__panel--${align}`)} hidden={!open}>
        {typeof children === 'function' ? children(close) : children}
      </div>
    </div>
  );
}
