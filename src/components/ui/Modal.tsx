import React, { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from './Button';
import { cx } from './cx';
import { useFocusTrap } from './useFocusTrap';

interface ModalProps {
  open?: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** Element to focus on open; defaults to the first focusable control after the close button. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  closeLabel?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Accessible dialog: portal, aria-modal, labelled title, Esc to close,
 * focus trap, focus restore and body scroll lock.
 */
export function Modal({
  open = true,
  onClose,
  title,
  description,
  size = 'md',
  initialFocusRef,
  closeLabel = 'Close dialog',
  className,
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  useFocusTrap(open, panelRef, onClose, { initialFocusRef });

  if (!open) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cx('modal-panel', `modal-panel--${size}`, className)}
      >
        <div className="modal__header">
          <div>
            <h2 id={titleId} className="modal__title">
              {title}
            </h2>
            {description && (
              <p id={descId} className="modal__description">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            iconOnly
            aria-label={closeLabel}
            data-modal-close="true"
            onClick={onClose}
          >
            <X size={16} aria-hidden />
          </Button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}
