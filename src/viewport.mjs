// Layout geometry stays independent of browser pinch/focus zoom.
export function viewportMetrics({
  layoutHeight,
  visualHeight,
  top = 0,
  scale = 1,
  editing = false,
}) {
  const zoomed = Math.abs(scale - 1) > 0.05;
  const keyboard = editing && !zoomed && visualHeight < layoutHeight * 0.8;
  return {
    keyboard,
    inset: keyboard ? Math.max(0, layoutHeight - visualHeight - top) : 0,
    follow: keyboard && !zoomed,
  };
}
export function focusScrollDelta(rect, top, bottom, gap = 16) {
  if (rect.bottom > bottom - gap) return rect.bottom - bottom + gap;
  if (rect.top < top + gap) return rect.top - top - gap;
  return 0;
}
