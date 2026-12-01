import { DialogSurface } from "./DialogSurface";
import { viewportMetrics, focusScrollDelta } from "./viewport.mjs";
import { DiscardConfirmation } from "./OverlayLayer";
import { useEffect, useRef, useState, useCallback } from "react";
export function useViewport() {
  useEffect(() => {
    const root = document.documentElement;
    const viewport = window.visualViewport;
    let frame,
      followTimer,
      settleTimer,
      keyboardWasOpen = false;
    const measure = () => {
      const active = document.activeElement;
      const editing = Boolean(
        active?.matches(
          "input:not([type=checkbox]):not([type=radio]),textarea,select",
        ) && !active.closest("[aria-hidden=true]"),
      );
      const height = viewport?.height || innerHeight,
        top = viewport?.offsetTop || 0;
      return {
        active,
        height,
        top,
        ...viewportMetrics({
          layoutHeight: innerHeight,
          visualHeight: height,
          top,
          scale: viewport?.scale || 1,
          editing,
        }),
      };
    };
    const followActive = () => {
      const { active, height, top, follow } = measure();
      if (!follow || !active?.isConnected) return;
      let owner = active.parentElement;
      while (owner && owner !== document.body) {
        if (
          /(auto|scroll)/.test(getComputedStyle(owner).overflowY) &&
          owner.scrollHeight > owner.clientHeight
        )
          break;
        owner = owner.parentElement;
      }
      if (!owner || owner === document.body) return;
      const headerBottom =
        document.querySelector(".topbar")?.getBoundingClientRect().bottom ||
        top;
      const delta = focusScrollDelta(
        active.getBoundingClientRect(),
        Math.max(top, headerBottom),
        top + height,
      );
      if (Math.abs(delta) > 1)
        owner.scrollBy({ top: delta, behavior: "instant" });
    };
    const update = (follow = false) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { height, top, inset, keyboard } = measure();
        root.style.setProperty("--visible-height", `${height}px`);
        root.style.setProperty("--visible-top", `${top}px`);
        root.style.setProperty("--keyboard-inset", `${inset}px`);
        root.classList.toggle("keyboard-open", keyboard);
        if (
          keyboardWasOpen &&
          !keyboard &&
          Math.abs((viewport?.scale || 1) - 1) < 0.05
        ) {
          root.style.setProperty("--keyboard-inset", "0px");
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
        keyboardWasOpen = keyboard;
      });
      if (follow) {
        clearTimeout(followTimer);
        followTimer = setTimeout(followActive, 180);
      }
    };
    const resize = () => update(true);
    const scroll = () => update(false);
    const blur = () => {
      clearTimeout(settleTimer);
      update(false);
      // iOS closes its keyboard asynchronously; discard stale keyboard padding after it settles.
      settleTimer = setTimeout(() => {
        update(false);
        const active = document.activeElement;
        if (
          !active?.matches(
            "input:not([type=checkbox]):not([type=radio]),textarea,select",
          )
        ) {
          root.style.setProperty("--keyboard-inset", "0px");
          root.classList.remove("keyboard-open");
          const owner = document.querySelector(".main-content");
          if (owner)
            owner.scrollTop = Math.min(
              owner.scrollTop,
              Math.max(0, owner.scrollHeight - owner.clientHeight),
            );
          if (!document.querySelector("[role=dialog]"))
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
      }, 350);
    };
    update();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", scroll);
    window.addEventListener("resize", resize);
    document.addEventListener("focusin", resize);
    document.addEventListener("focusout", blur);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(followTimer);
      clearTimeout(settleTimer);
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("focusin", resize);
      document.removeEventListener("focusout", blur);
      root.style.removeProperty("--keyboard-inset");
      root.classList.remove("keyboard-open");
    };
  }, []);
}

export function Sheet({ title, onClose, children, busy = false }) {
  const ref = useRef(null),
    baseline = useRef(null);
  const [discard, setDiscard] = useState(false);
  const fingerprint = () =>
    JSON.stringify(
      [
        ...(ref.current?.querySelectorAll(
          "form input,form select,form textarea",
        ) || []),
      ]
        .filter(
          (node) =>
            node.type !== "hidden" &&
            (!node.closest(".choice-control") ||
              node.classList.contains("choice-validation")),
        )
        .map((node) => [
          node.name,
          node.type,
          node.type === "checkbox" ? node.checked : node.value,
        ]),
    );
  const captureContent = useCallback((node) => {
    ref.current = node;
    if (node && baseline.current === null) baseline.current = fingerprint();
  }, []);
  function requestClose() {
    if (busy) return;
    if (baseline.current !== null && fingerprint() !== baseline.current)
      setDiscard(true);
    else onClose();
  }
  return (
    <DialogSurface
      title={title}
      contentRef={captureContent}
      onClose={requestClose}
      busy={busy}
    >
      <div
        className="sheet-body"
        inert={discard || undefined}
        onClickCapture={(event) => {
          if (
            event.target.closest('.sheet-footer button[type="button"]')
              ?.textContent === "Vazgeç"
          ) {
            event.stopPropagation();
            event.preventDefault();
            requestClose();
          }
        }}
      >
        {children}
      </div>
      {discard && (
        <DiscardConfirmation
          onContinue={() => setDiscard(false)}
          onDiscard={onClose}
        />
      )}
    </DialogSurface>
  );
}

export const roleName = {
  admin: "Yönetici",
  editor: "Düzenleyici",
  user: "Kullanıcı",
  viewer: "Gözlemci",
};
export const can = (u, task) =>
  task === "admin"
    ? u?.role === "admin"
    : task === "edit"
      ? ["admin", "editor"].includes(u?.role)
      : task === "create"
        ? ["admin", "editor", "user"].includes(u?.role)
        : true;
export const fmt = (c) =>
  new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(c / 100);
export const tone = (c) => (c > 0 ? "positive" : c < 0 ? "danger-text" : "");
export const KIND = [
  "Açılış",
  "Alacak",
  "Borç",
  "Tahsilat",
  "Ödeme",
  "Virman",
  "Kart harcaması",
  "Kart iadesi",
  "Kart ödemesi",
];
export function Badge({ kind, effect, neutral = false }) {
  const short = {
    "Faturalı Alış": "Fat. Alış",
    "Faturasız Alış": "Fatsız. Alış",
    Alacak: "Satış",
    Borç: "Alış",
    "Kart harcaması": "Ödeme",
    "Kart iadesi": "Tahsilat",
    "Kart ödemesi": "Virman",
  };
  return (
    <span
      title={kind}
      className={
        "cari-badge " +
        (neutral
          ? "effect-neutral"
          : effect !== undefined
            ? effect > 0
              ? "effect-positive"
              : effect < 0
                ? "effect-negative"
                : "effect-neutral"
            : "kind-" + kind.replaceAll(" ", "-"))
      }
    >
      {short[kind] || kind}
    </span>
  );
}
