import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconClose } from './Icons.jsx';

// Open dialogs, innermost last: only the top one answers Esc / Tab.
const stack = [];

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal surface: focus trap, Esc to close, focus restore, aria-modal.
 * kind: 'drawer-right' | 'drawer-left' | 'modal' | 'fullscreen'
 */
export default function Dialog({ open, onClose, title, kind = 'modal', className = '', children, hideTitle = false, labelledBy, footer, theme }) {
  const ref = useRef(null);
  const lastFocus = useRef(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const token = {};
    stack.push(token);
    lastFocus.current = document.activeElement;
    const el = ref.current;
    const first = el?.querySelector('[data-autofocus]') || el?.querySelector(FOCUSABLE);
    requestAnimationFrame(() => first?.focus());

    const onKey = (e) => {
      if (stack[stack.length - 1] !== token) return;
      if (e.key === 'Escape') { e.stopPropagation(); onCloseRef.current(); }
      if (e.key !== 'Tab' || !el) return;
      const items = [...el.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null || n === document.activeElement);
      if (!items.length) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stack.splice(stack.indexOf(token), 1);
      lastFocus.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className={`dialog-root dialog-${kind}`} data-theme={theme}>
      <div className="dialog-scrim" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        className={`dialog-surface ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy || titleId}
        data-lenis-prevent
      >
        {title !== undefined && (
          <header className={`dialog-head ${hideTitle ? 'sr-only-head' : ''}`}>
            <h2 id={titleId} className={hideTitle ? 'sr-only' : 'dialog-title'}>{title}</h2>
            <button className="icon-btn dialog-close" onClick={onClose} aria-label="Close">
              <IconClose />
            </button>
          </header>
        )}
        <div className="dialog-body">{children}</div>
        {footer && <footer className="dialog-foot">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}
