// 겹쳐 열린 층이 있어도 마지막 층이 닫힐 때만 스크롤을 되돌린다
let locks = 0;
let previous = '';

export function lockScroll() {
  if (locks === 0) {
    previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  locks += 1;
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks === 0) document.body.style.overflow = previous;
}
