// 정보 창 위치: 마우스는 커서 옆, 터치는 손가락에 가리지 않게 위쪽·옆으로 띄운다

// 순수 헬퍼: (x, y)를 짚었을 때 w×h 창의 왼쪽 위 좌표
export function tipPosition(x, y, w, h, viewW, viewH, touch) {
  const clamp = (v, max) => Math.max(8, Math.min(v, max - 8));
  if (!touch) {
    return {
      left: x + 14 + w > viewW ? x - 14 - w : x + 14,
      top: y + 14 + h > viewH ? y - 14 - h : y + 14,
    };
  }
  // 손가락 반대편 옆, 손가락보다 위. 위가 모자라면 손가락 높이 옆에 둔다
  const left = x < viewW / 2 ? x + 56 : x - 56 - w;
  const above = y - 70 - h;
  return { left: clamp(left, viewW - w), top: clamp(above >= 8 ? above : y - h / 2, viewH - h) };
}

export const isTouchScreen = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

export function placeTip(el, x, y) {
  const p = tipPosition(x, y, el.offsetWidth, el.offsetHeight, window.innerWidth, window.innerHeight, isTouchScreen());
  el.style.left = `${p.left}px`;
  el.style.top = `${p.top}px`;
}
