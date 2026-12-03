import { useEffect, useId, useRef } from 'react';
import type { ComponentPropsWithRef, KeyboardEvent, ReactNode } from 'react';
import { FOCUSABLE_SELECTOR, getDialogA11y, getDialogClassName, getNextFocusIndex } from '@ella-ds/core';
import { Overlay } from './Overlay';
import type { ControlSize } from './types';

export interface DialogProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  open: boolean;
  onClose?: () => void;
  // 접근성 이름이 되므로 필수다
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  size?: ControlSize;
  // Esc·바깥 클릭으로 닫히지 않는다 (진행 중인 작업 등)
  persistent?: boolean;
}

const hasContent = (node: ReactNode) => node != null && node !== false && node !== '';

export function Dialog({ open, onClose, title, description, footer, size, persistent, className, children, ...rest }: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const hasDescription = hasContent(description);

  // 열리면 안쪽 첫 요소로 포커스를 옮기고, 닫히면 열기 전 위치로 돌려준다
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    (panel?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? panel)?.focus();
    return () => previous?.focus?.();
  }, [open]);

  // Tab이 대화상자 밖으로 나가지 않게 가둔다
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    rest.onKeyDown?.(event);
    if (event.key !== 'Tab' || !panelRef.current) return;
    const items = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)];
    const next = getNextFocusIndex({ count: items.length, current: items.indexOf(document.activeElement as HTMLElement), shift: event.shiftKey });
    event.preventDefault();
    (items[next] ?? panelRef.current).focus();
  };

  return (
    <Overlay open={open} onClose={onClose} persistent={persistent}>
      <div
        {...rest}
        ref={panelRef}
        tabIndex={-1}
        className={[getDialogClassName({ size }), className].filter(Boolean).join(' ')}
        {...getDialogA11y({ titleId, descriptionId: hasDescription ? descriptionId : undefined })}
        onKeyDown={onKeyDown}
      >
        <div className="eds-dialog__header">
          <h2 id={titleId} className="eds-dialog__title">
            {title}
          </h2>
          {hasDescription && (
            <p id={descriptionId} className="eds-dialog__description">
              {description}
            </p>
          )}
        </div>
        <div className="eds-dialog__body">{children}</div>
        {hasContent(footer) && <div className="eds-dialog__footer">{footer}</div>}
      </div>
    </Overlay>
  );
}
