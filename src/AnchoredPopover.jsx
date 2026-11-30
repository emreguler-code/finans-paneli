import { useId, useCallback, useRef } from "react";
import * as Popover from "@radix-ui/react-popover";
import { X } from "lucide-react";
import { registerFloatingPanel } from "./FloatingPanel";

export function AnchoredPopover({
  anchor,
  onClose,
  title,
  children,
  width = 340,
  className = "",
}) {
  const id = useId(),
    ref = useRef(null),
    close = useRef(onClose);
  close.current = onClose;
  const attach = useCallback(
    (element) => {
      ref.current = element;
      if (element)
        return registerFloatingPanel(id, element, anchor, () =>
          close.current(),
        );
    },
    [id, anchor],
  );
  return (
    <Popover.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Popover.Anchor virtualRef={{ current: anchor }} />
      <Popover.Portal>
        <Popover.Content
          ref={attach}
          data-floating-panel={id}
          aria-label={title}
          className={"floating-panel radix-popover " + className}
          sideOffset={8}
          collisionPadding={12}
          align="start"
          style={{ width, maxWidth: "calc(100vw - 24px)" }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            ref.current
              ?.querySelector("button")
              ?.focus({ preventScroll: true });
          }}
          onInteractOutside={(event) => {
            if (anchor?.contains(event.target)) event.preventDefault();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (anchor?.isConnected) anchor.focus({ preventScroll: true });
          }}
        >
          <header className="floating-heading">
            <h2>{title}</h2>
            <button
              type="button"
              className="icon-button"
              aria-label="Pencereyi kapat"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </header>
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
