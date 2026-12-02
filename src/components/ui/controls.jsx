// Project-owned shadcn/ui-style primitives: Radix behavior, CVA variants, Tailwind utilities.
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { Check, ChevronDown } from "lucide-react";
import { cva } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...values) => twMerge(clsx(values));
const buttonVariants = cva(
  "inline-flex min-h-[var(--control-size)] items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[var(--accent)] text-white hover:opacity-90",
        outline:
          "border border-[var(--line)] bg-white text-[var(--ink)] hover:bg-[var(--surface-hover)]",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
export function Button({ variant, className, ...props }) {
  return (
    <button className={cn(buttonVariants({ variant }), className)} {...props} />
  );
}
export function Input({ className, ...props }) {
  return (
    <input
      data-slot="input"
      className={cn(
        "h-[var(--control-size)] w-full min-w-0 rounded-lg border border-[var(--line)] bg-white px-3 text-base md:text-sm text-[var(--ink)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
export function Alert({ className, children, ...props }) {
  return (
    <div
      role="note"
      className={cn(
        "rounded-lg border border-[var(--line)] bg-[var(--surface-hover)] p-2 text-xs text-[var(--accent)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
export function Checkbox({ className, ...props }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded border border-[var(--muted)] bg-white text-white data-[state=checked]:border-[var(--accent)] data-[state=checked]:bg-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator>
        <Check size={14} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
export function AccordionSection({ title, summary, open, region, children }) {
  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      defaultValue={open ? "section" : undefined}
      className="entry-accordion"
    >
      <AccordionPrimitive.Item
        value="section"
        data-region={region}
        className="entry-section entry-fold"
      >
        <AccordionPrimitive.Header>
          <AccordionPrimitive.Trigger className="entry-fold-trigger group flex min-h-[var(--control-size)] w-full items-center gap-2 text-left text-sm font-medium">
            <span>{title}</span>
            {summary && (
              <small className="ml-auto text-xs text-[var(--muted)]">
                {summary}
              </small>
            )}
            <ChevronDown
              size={16}
              className={cn(
                "shrink-0 group-data-[state=open]:rotate-180",
                !summary && "ml-auto",
              )}
            />
          </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
        <AccordionPrimitive.Content forceMount className="entry-section-fields">
          {children}
        </AccordionPrimitive.Content>
      </AccordionPrimitive.Item>
    </AccordionPrimitive.Root>
  );
}
