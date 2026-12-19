import React, { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from './Button';
import { cx } from './cx';
import { useFocusTrap } from './useFocusTrap';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  side?: 'left' | 'right';
  className?: string;
  /** "panel" focuses the panel itself on open (for lists of links); default focuses the first control. */
  initialFocus?: 'first' | 'panel';
  children: React.ReactNode;
}

/** Slide-in side panel (mobile navigation, carts). Same a11y contract as Modal. */
export function Drawer({ open, onClose, title, side = 'right', className, initialFocus = 'first', children }: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(open, panelRef, onClose, initialFocus === 'panel' ? { initialFocusRef: panelRef } : undefined);

  if (!open) return null;

  return createPortal(
    <div
      className="drawer-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx('drawer-panel', `drawer-panel--${side}`, className)}
      >
        <div className="drawer__header">
          <h2 id={titleId} className="drawer__title">
            {title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label="Close menu"
            data-modal-close="true"
            onClick={onClose}
          >
            <X size={18} aria-hidden />
          </Button>
        </div>
        <div className="drawer__body">{children}</div>
      </div>
    </div>,
    document.body
  );
}
