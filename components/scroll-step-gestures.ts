// Consume one vertical gesture inside a chapter. At either end, let the page scroll.
export function listenForSteps(element: HTMLElement, step: (direction: number) => boolean) {
  let lastWheel = -Infinity;
  let lastDirection = 0;
  let touchStart: Touch | undefined;
  let touchHandled = false;

  function wheel(event: WheelEvent) {
    if (event.target instanceof HTMLSelectElement) return;
    if (!event.cancelable || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const now = performance.now();
    const direction = Math.sign(event.deltaY);
    const tail = direction === lastDirection && now - lastWheel < 160;
    if (!tail && !step(direction)) return;
    event.preventDefault();
    lastDirection = direction;
    lastWheel = now;
  }
  function start(event: TouchEvent) {
    if (event.target instanceof HTMLSelectElement) { touchStart = undefined; return; }
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
    touchHandled = false;
  }
  function move(event: TouchEvent) {
    if (!touchStart || event.touches.length !== 1 || !event.cancelable) return;
    if (touchHandled) { event.preventDefault(); return; }
    const dx = event.touches[0].clientX - touchStart.clientX;
    const dy = touchStart.clientY - event.touches[0].clientY;
    if (Math.abs(dy) < 6 || Math.abs(dx) >= Math.abs(dy)) return;
    touchHandled = step(Math.sign(dy));
    if (touchHandled) event.preventDefault();
  }
  element.addEventListener('wheel', wheel, {passive:false});
  element.addEventListener('touchstart', start, {passive:true});
  element.addEventListener('touchmove', move, {passive:false});
  return () => {
    element.removeEventListener('wheel', wheel);
    element.removeEventListener('touchstart', start);
    element.removeEventListener('touchmove', move);
  };
}
