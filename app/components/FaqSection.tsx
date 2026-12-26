import React from "react";
import { HelpCircle, ChevronDown } from "lucide-react";
import { LocalizedText } from "@/app/components/LocalizedCopy";

export interface FaqEntry {
  q?: string;
  a?: string;
  question?: string;
  answer?: string;
}

export interface FaqSectionProps {
  items: FaqEntry[];
  id?: string;
  headingId?: string;
  eyebrow?: string;
  title?: React.ReactNode;
  description?: string;
  accordionName?: string;
  cta?: React.ReactNode;
  className?: string;
}

/**
 * Shared Frequently Asked Questions section matching the canonical Home Page
 * 12-column sticky header + native `<details>` accordion layout.
 */
export function FaqSection({
  items,
  id,
  headingId,
  eyebrow = "Everything Answered",
  title = "Frequently Asked Questions",
  description = "Find answers to common questions about simulations, classroom usage, and browser compatibility.",
  accordionName = "openlabs-faq",
  cta,
  className = "",
}: FaqSectionProps) {
  if (!items || items.length === 0) return null;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-border bg-card/30 ${className}`.trim()}
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-primary">
            <HelpCircle size={13} />
            <span>{eyebrow}</span>
          </div>
          <h2
            id={headingId}
            className="text-2xl sm:text-4xl font-black text-foreground tracking-tight"
          >
            {title}
          </h2>
          {description ? (
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          ) : null}
          {cta ? <div className="pt-3">{cta}</div> : null}
        </div>

        <div className="lg:col-span-8 space-y-3">
          {items.map((faq, index) => {
            const questionText = faq.q ?? faq.question ?? "";
            const answerText = faq.a ?? faq.answer ?? "";

            return (
              <details
                key={index}
                name={accordionName}
                className="group rounded-2xl bg-card border border-border/80 shadow-xs overflow-hidden open:border-primary/40 open:shadow-sm transition-all duration-200"
              >
                <summary className="flex items-center justify-between px-5 py-4 cursor-pointer list-none select-none outline-none">
                  <span className="font-bold text-foreground text-xs sm:text-sm group-hover:text-primary transition-colors pr-4">
                    <LocalizedText text={questionText} />
                  </span>
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-muted border border-border flex items-center justify-center group-open:bg-primary/10 group-open:border-primary/20 transition-colors">
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-open:text-primary group-open:rotate-180 transition-transform duration-200" />
                  </span>
                </summary>
                <div className="px-5 pb-4 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/60 pt-3">
                  <p>
                    <LocalizedText text={answerText} />
                  </p>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
