import { useLayoutEffect, useRef } from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { TriangleAlert } from "lucide-react";
const inertLocks = new WeakMap();
let scrollLocks = 0,
  priorOverflow = "";
export function isolateBackground(elements) {
  if (scrollLocks++ === 0) {
    priorOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  for (const el of elements) {
    const lock = inertLocks.get(el) || { count: 0, initial: el.inert };
    lock.count++;
    inertLocks.set(el, lock);
    el.inert = true;
  }
  return () => {
    for (const el of elements) {
      const lock = inertLocks.get(el);
      if (lock && --lock.count === 0) {
        if (el.isConnected) el.inert = lock.initial;
        inertLocks.delete(el);
      }
    }
    if (--scrollLocks === 0) document.body.style.overflow = priorOverflow;
  };
}
// Radix owns focus trapping; the existing inert lock remains shared with drawers.
export function DiscardConfirmation({ onContinue, onDiscard }) {
  const safe = useRef(null);
  useLayoutEffect(
    () =>
      isolateBackground([...document.querySelectorAll(".app,.drawer-layer")]),
    [],
  );
  return (
    <AlertDialog.Root open>
      <AlertDialog.Portal>
        <AlertDialog.Overlay asChild>
          <button
            type="button"
            tabIndex={-1}
            className="overlay-shade dialog-shade"
            aria-label="Onayı kapat, düzenlemeye dön"
            onClick={onContinue}
          />
        </AlertDialog.Overlay>
        <AlertDialog.Content
          className="discard-confirm radix-alert"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            safe.current?.focus({ preventScroll: true });
          }}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            onContinue();
          }}
        >
          <div className="alert-copy">
            <TriangleAlert size={24} aria-hidden="true" />
            <div>
              <AlertDialog.Title>
                Değişikliklerden vazgeçilsin mi?
              </AlertDialog.Title>
              <AlertDialog.Description>
                Bu işlem henüz kaydedilmedi. Çıkarsanız girdiğiniz bilgiler
                kaybolur.
              </AlertDialog.Description>
            </div>
          </div>
          <div className="confirmation-actions">
            <AlertDialog.Cancel asChild>
              <button
                ref={safe}
                type="button"
                className="primary-button"
                onClick={onContinue}
              >
                Düzenlemeye dön
              </button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button
                type="button"
                className="secondary-button danger-text"
                onClick={onDiscard}
              >
                Değişikliklerden vazgeç
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
