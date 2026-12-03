import { useEffect } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { createPortal } from 'react-dom';
import { getOverlayClassName, isDismissKey } from '@ella-ds/core';
import { lockScroll, unlockScroll } from './scrollLock';

export interface OverlayProps extends ComponentPropsWithRef<'div'> {
  open: boolean;
  // Esc나 scrim을 눌렀을 때 부른다 (persistent면 부르지 않는다)
  onClose?: () => void;
  persistent?: boolean;
  // 뒤 화면을 어둡게 한다 (기본 켜짐)
  scrim?: boolean;
}

// document.body 끝에 그려서 다른 요소의 쌓임 순서에 갇히지 않게 한다. 열려 있는 동안 뒤 화면 스크롤을 막는다
export function Overlay({ open, onClose, persistent, scrim = true, className, children, ...rest }: OverlayProps) {
  useEffect(() => {
    if (!open) return;
    lockScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (isDismissKey(event.key) && !persistent) onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      unlockScroll();
    };
  }, [open, persistent, onClose]);

  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div {...rest} className={[getOverlayClassName({ scrim }), className].filter(Boolean).join(' ')}>
      {scrim && <div className="eds-overlay__scrim" aria-hidden="true" onClick={persistent ? undefined : onClose} />}
      {children}
    </div>,
    document.body,
  );
}
