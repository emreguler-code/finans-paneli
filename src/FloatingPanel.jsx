import { useLayoutEffect, useEffect, useRef, useState, useId } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
const panels = new Map();
export function registerFloatingPanel(id, element, anchor, close) {
  panels.set(id, {
    element,
    anchor,
    close,
    parent: anchor?.closest("[data-floating-panel]")?.dataset.floatingPanel,
  });
  return () => panels.delete(id);
}
function inside(id, target) {
  let node = target?.closest?.("[data-floating-panel]");
  while (node) {
    const key = node.dataset.floatingPanel;
    if (key === id) return true;
    const parent = panels.get(key)?.parent;
    node = parent ? panels.get(parent)?.element : null;
  }
  return false;
}
export function FloatingPanel({
  anchor,
  alignTo,
  onClose,
  title,
  children,
  className = "",
  width = 400,
  id: externalId,
  autoFocus = true,
  maxPanelHeight = Infinity,
  mobileFit = false,
  exiting = false,
}) {
  const generated = useId(),
    id = externalId || generated,
    ref = useRef(null),
    close = useRef(onClose);
  close.current = onClose;
  const [position, setPosition] = useState({
    visibility: "hidden",
    left: 8,
    top: 8,
  });
  useLayoutEffect(() => {
    const parent = anchor?.closest("[data-floating-panel]")?.dataset
      .floatingPanel;
    for (const [key, panel] of panels)
      if (key !== parent && !inside(key, anchor)) panel.close();
    panels.set(id, {
      element: ref.current,
      anchor,
      parent,
      close: () => close.current(),
    });
    const update = () => {
      if (!anchor?.isConnected) return close.current();
      const r = (alignTo || anchor).getBoundingClientRect(),
        v = window.visualViewport,
        x = v?.offsetLeft || 0,
        y = v?.offsetTop || 0,
        w = v?.width || innerWidth,
        h = v?.height || innerHeight;
      if (mobileFit && innerWidth <= 760) {
        const header = document
            .querySelector(".topbar")
            ?.getBoundingClientRect(),
          nav = document.querySelector(".mobile-nav"),
          navBox = nav?.getClientRects().length
            ? nav.getBoundingClientRect()
            : null;
        const top = Math.max(y + 8, header?.bottom || y + 8),
          bottom = Math.min(y + h - 8, navBox?.top || y + h - 8);
        setPosition({
          left: x + 12,
          top,
          width: Math.max(0, w - 24),
          maxHeight: Math.max(80, bottom - top),
          visibility: "visible",
          zIndex: 160 + panels.size,
        });
        return;
      }
      const targetWidth = Math.min(
        typeof width === "function" ? width() : width,
        w - 16,
      );
      const limit = Number.isFinite(maxPanelHeight)
          ? Math.min(maxPanelHeight, h * 0.7)
          : h - 16,
        height = Math.min(ref.current.scrollHeight, h - 16, limit);
      const below = r.bottom + 8;
      const top =
        below + height <= y + h - 8
          ? below
          : r.top - height - 8 >= y + 8
            ? r.top - height - 8
            : Math.max(y + 8, Math.min(below, y + h - height - 8));
      setPosition({
        left: Math.max(x + 8, Math.min(r.left, x + w - targetWidth - 8)),
        top,
        width: targetWidth,
        maxHeight: Math.min(y + h - top - 8, limit),
        visibility: "visible",
        zIndex: 160 + panels.size,
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      panels.delete(id);
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, [anchor, alignTo, id, width, maxPanelHeight, mobileFit]);
  useEffect(() => {
    const previous = document.activeElement;
    if (autoFocus)
      ref.current
        ?.querySelector("input,button,select")
        ?.focus({ preventScroll: true });
    const pointer = (e) => {
      if (!inside(id, e.target) && !anchor?.contains(e.target)) {
        if (e.target.closest?.(".backdrop")) {
          const stop = (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
          };
          document.addEventListener("click", stop, {
            capture: true,
            once: true,
          });
          setTimeout(
            () => document.removeEventListener("click", stop, true),
            500,
          );
        }
        close.current();
      }
    };
    const key = (e) => {
      if (e.key === "Escape" && [...panels.keys()].at(-1) === id) {
        e.preventDefault();
        e.stopPropagation();
        close.current();
        anchor?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", pointer);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", pointer);
      document.removeEventListener("keydown", key, true);
      if (previous?.isConnected && document.activeElement === document.body)
        previous.focus({ preventScroll: true });
    };
  }, [anchor, id]);
  return createPortal(
    <section
      ref={ref}
      id={externalId}
      data-floating-panel={id}
      inert={exiting || undefined}
      aria-hidden={exiting || undefined}
      data-exiting={exiting || undefined}
      className={"floating-panel " + className}
      role="dialog"
      aria-modal="false"
      aria-label={title}
      style={position}
    >
      <header className="floating-heading">
        <h2>{title}</h2>
        <button
          className="icon-button"
          aria-label="Pencereyi kapat"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </header>
      {children}
    </section>,
    document.body,
  );
}
