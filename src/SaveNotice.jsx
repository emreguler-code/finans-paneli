import { LoaderCircle } from "lucide-react";
export function SaveNotice({ phase = "preview", error = "" }) {
  const state = error ? "error" : phase;
  const text =
    error ||
    (phase === "saved"
      ? "Kaydedildi"
      : phase === "saving"
        ? "Kaydediliyor…"
        : phase === "resetting"
          ? "Yeni işlem hazırlanıyor…"
          : "Önizleme");
  return (
    <div
      className="preview-notice"
      data-state={state}
      role={error ? "alert" : "status"}
      aria-live={error ? "assertive" : "polite"}
    >
      {["saving", "resetting"].includes(state) && (
        <LoaderCircle size={14} className="loading-spinner" />
      )}
      {text}
    </div>
  );
}
