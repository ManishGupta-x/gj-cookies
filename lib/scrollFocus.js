// Pick the section at the viewport midpoint in either direction, including anchor jumps.
// A short footer can never reach the midpoint, so let it take over at the bottom.
export function watchScrollFocus(items, onChange) {
  let current, frame = 0;
  const update = () => {
    frame = 0;
    const middle = innerHeight / 2;
    const last = items[items.length - 1];
    const atEnd = last.matches('footer') && last.getBoundingClientRect().bottom <= innerHeight + 1;
    const next = atEnd ? last : (items.find(el => el.getBoundingClientRect().bottom > middle) || last);
    if (next !== current) {
      current = next;
      onChange(next);
    }
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  const resize = new ResizeObserver(schedule);
  items.forEach(el => resize.observe(el));
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
  };
}
