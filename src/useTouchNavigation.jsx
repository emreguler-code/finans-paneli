import { useRef, useState } from "react";
import { useDrag } from "@use-gesture/react";
export function useTouchNavigation(target, { onBack, onRefresh }) {
  const start = useRef(null),
    pending = useRef(false),
    [refreshing, setRefreshing] = useState(false);
  useDrag(
    ({ first, last, movement: [x, y], xy, event, cancel }) => {
      if (first) {
        const node = event.target,
          rect = target.current?.getBoundingClientRect();
        const blocked =
          !rect ||
          !onBack ||
          event.touches?.length > 1 ||
          node.closest?.(
            "input,textarea,select,button,a,summary,[role=combobox],[role=dialog],[data-floating-panel],table,.finance-table,.cari-tabs,.party-context-tabs",
          ) ||
          !window.getSelection()?.isCollapsed;
        start.current = blocked
          ? null
          : {
              left: xy[0] - rect.left,
              width: rect.width,
              top: target.current.scrollTop <= 1,
            };
        if (blocked) cancel();
      }
      if (!last || !start.current) return;
      const initial = start.current;
      start.current = null;
      if (
        x > 90 &&
        x > Math.abs(y) * 1.8 &&
        initial.left > 24 &&
        initial.left < initial.width * 0.55
      ) {
        onBack();
        return;
      }
      if (
        y > 100 &&
        y > Math.abs(x) * 1.8 &&
        initial.top &&
        onRefresh &&
        !pending.current
      ) {
        pending.current = true;
        setRefreshing(true);
        Promise.resolve()
          .then(onRefresh)
          .catch(() => {})
          .finally(() => {
            pending.current = false;
            setRefreshing(false);
          });
      }
    },
    {
      target,
      pointer: { touch: true },
      eventOptions: { passive: true },
    },
  );
  return refreshing;
}
