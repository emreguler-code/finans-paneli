import { useId } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export function DialogSurface({
  title,
  description,
  children,
  onClose,
  busy = false,
  contentRef,
}) {
  const descriptionId = useId();
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-shade" />
        <Dialog.Content
          ref={contentRef}
          className="finance-dialog finance-sheet"
          aria-describedby={description ? descriptionId : undefined}
          onEscapeKeyDown={(event) => {
            if (
              busy ||
              (event.detail?.originalEvent?.target || event.target).closest?.(
                "[data-floating-panel]",
              )
            )
              event.preventDefault();
          }}
          onInteractOutside={(event) => {
            if (
              busy ||
              (event.detail?.originalEvent?.target || event.target).closest?.(
                "[data-floating-panel]",
              )
            )
              event.preventDefault();
          }}
        >
          <header className="dialog-heading">
            <div>
              <Dialog.Title>{title}</Dialog.Title>
              {description && (
                <Dialog.Description id={descriptionId}>
                  {description}
                </Dialog.Description>
              )}
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="Paneli kapat"
              disabled={busy}
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
