import { AccordionSection } from "./components/ui/controls";
import { useState, useId } from "react";
import { createPortal } from "react-dom";
export function FormSection({
  title,
  summary,
  children,
  optional = false,
  open = false,
  region,
}) {
  return optional ? (
    <AccordionSection {...{ title, summary, open, region }}>
      {children}
    </AccordionSection>
  ) : (
    <section data-region={region} className="entry-section">
      <h3>{title}</h3>
      <div className="entry-section-fields">{children}</div>
    </section>
  );
}
function validationTarget(node) {
  if (node.classList.contains("choice-validation"))
    return (
      node.closest(".choice-control")?.querySelector(".choice-trigger") || node
    );
  return node.classList.contains("date-validation")
    ? node.previousElementSibling
    : node;
}
export function EntryForm({
  onSubmit,
  children,
  className = "",
  id,
  onValidation,
  onEdit,
  hideSummary = false,
  ...props
}) {
  const [issues, setIssues] = useState([]),
    issueId = useId();
  function clear() {
    issues.forEach(({ control, previous }) => {
      control.removeAttribute("aria-invalid");
      if (previous) control.setAttribute("aria-describedby", previous);
      else control.removeAttribute("aria-describedby");
    });
    setIssues([]);
    onValidation?.("");
  }
  function submit(event) {
    event.preventDefault();
    clear();
    const invalid = [...event.currentTarget.elements].filter(
      (n) => n.willValidate && !n.validity.valid,
    );
    if (invalid.length) {
      const next = invalid.map((node, i) => {
        const label = node.closest("label");
        const name = label
          ? [...label.childNodes]
              .filter((n) => n.nodeType === 3)
              .map((n) => n.textContent)
              .join("")
              .replace("*", "")
              .trim()
          : node.getAttribute("aria-label") || "Bu alan";
        const message = node.validity.valueMissing
          ? `${name} alanını doldurun.`
          : node.validity.typeMismatch
            ? `${name} için geçerli bir değer girin.`
            : `${name} değerini kontrol edin.`;
        const key = issueId + "-" + i,
          control = validationTarget(node),
          previous = control.getAttribute("aria-describedby");
        control.setAttribute("aria-invalid", "true");
        control.setAttribute(
          "aria-describedby",
          [previous, key].filter(Boolean).join(" "),
        );
        return { node, control, label, message, key, previous };
      });
      setIssues(next);
      onValidation?.(
        invalid.some((n) => n.validity.valueMissing)
          ? "Gerekli alanlar"
          : "İşaretli alanları kontrol edin.",
      );
      focus(next[0].node);
      return;
    }
    onSubmit(event);
  }
  function focus(node) {
    let parent = node.parentElement;
    while (parent) {
      if (parent.tagName === "DETAILS") parent.open = true;
      if (parent.matches('.entry-fold[data-state="closed"]'))
        parent.querySelector(".entry-fold-trigger")?.click();
      parent = parent.parentElement;
    }
    const target = validationTarget(node);
    requestAnimationFrame(() => {
      target?.scrollIntoView({ block: "nearest" });
      target?.focus({ preventScroll: true });
    });
  }
  return (
    <form
      id={id}
      className={"finance-form entry-form " + className}
      noValidate
      {...props}
      onSubmit={submit}
      onInput={() => {
        if (issues.length) clear();
        onEdit?.();
      }}
      onChange={() => {
        if (issues.length) clear();
        onEdit?.();
      }}
    >
      {issues.length > 0 && !hideSummary && (
        <div className="entry-errors" role="alert">
          <strong>Kaydetmek için işaretli alanları kontrol edin.</strong>
          {issues.map((issue) => (
            <button
              type="button"
              key={issue.key}
              onClick={() => focus(issue.node)}
            >
              {issue.message}
            </button>
          ))}
        </div>
      )}
      {children}
      {issues
        .filter((x) => x.label)
        .map((issue) =>
          createPortal(
            <span className="field-error" id={issue.key}>
              {issue.message}
            </span>,
            issue.label,
            issue.key,
          ),
        )}
    </form>
  );
}
