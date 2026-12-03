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

// 열린 순서대로 쌓는다. Esc는 맨 위 층만 처리해서, 대화상자 안의 확인창을 Esc로 닫아도 아래 대화상자가 같이 닫히지 않게 한다
const stack: symbol[] = [];

export function pushOverlay(): symbol {
  const token = Symbol('overlay');
  stack.push(token);
  return token;
}

export function popOverlay(token: symbol) {
  const index = stack.indexOf(token);
  if (index >= 0) stack.splice(index, 1);
}

export const isTopOverlay = (token: symbol) => stack[stack.length - 1] === token;
