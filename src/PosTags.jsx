import { useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { FloatingPanel } from "./FloatingPanel";
import { posKey, posLabel, posSuggestions } from "./pos-tags.mjs";
export function PosTags({ value, onChange, parties }) {
  const [query, setQuery] = useState(""),
    [open, setOpen] = useState(false),
    [index, setIndex] = useState(0),
    anchor = useRef(null),
    id = useId();
  const options = posSuggestions(parties),
    key = posKey(query);
  const filtered = options.filter(
    (o) => !value.includes(o.value) && posKey(o.label).includes(key),
  );
  const exists =
    options.some((o) => posKey(o.label) === key) ||
    value.some((v) => posKey(posLabel(v)) === key);
  const choices = [
    ...filtered,
    ...(key && !exists
      ? [
          {
            value: "custom:" + query.trim().replace(/\s+/gu, " "),
            label: query.trim(),
            create: true,
          },
        ]
      : []),
  ];
  function choose(option) {
    if (!option) return;
    onChange([...value, option.value]);
    setQuery("");
    setOpen(false);
    setIndex(0);
    anchor.current?.focus({ preventScroll: true });
  }
  return (
    <div className="pos-tag-field">
      <div className="pos-tag-control">
        {value.map((v) => (
          <span className="pos-chip" key={v}>
            {posLabel(v)}
            <button
              type="button"
              aria-label={posLabel(v) + " kaldır"}
              onClick={() => onChange(value.filter((x) => x !== v))}
            >
              <X size={14} />
            </button>
          </span>
        ))}
        <input
          ref={anchor}
          role="combobox"
          aria-label="POS bankaları ve programları"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          aria-activedescendant={
            open && choices[index] ? id + "-" + index : undefined
          }
          placeholder="Banka veya program yazın"
          value={query}
          maxLength={80}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
              setIndex((i) =>
                Math.max(
                  0,
                  Math.min(
                    choices.length - 1,
                    i + (e.key === "ArrowDown" ? 1 : -1),
                  ),
                ),
              );
            }
            if (e.key === "Enter") {
              e.preventDefault();
              choose(choices[index]);
            }
            if (e.key === "Escape") {
              e.stopPropagation();
              setOpen(false);
            }
            if (e.key === "Tab") setOpen(false);
          }}
        />
      </div>
      {open && (
        <FloatingPanel
          anchor={anchor.current?.parentElement}
          title="POS banka ve programları"
          autoFocus={false}
          width={320}
          maxPanelHeight={280}
          className="choice-panel"
          onClose={() => setOpen(false)}
        >
          <div id={id} role="listbox" aria-label="POS önerileri">
            {choices.map((o, i) => (
              <button
                type="button"
                role="option"
                aria-selected={i === index}
                id={id + "-" + i}
                key={o.value}
                onClick={() => choose(o)}
              >
                {o.create ? "Yeni ekle: " : ""}
                {o.label}
              </button>
            ))}
            {!choices.length && (
              <p className="calendar-hint">Tüm eşleşmeler seçili.</p>
            )}
          </div>
        </FloatingPanel>
      )}
    </div>
  );
}
