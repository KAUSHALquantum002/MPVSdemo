import { GlossarySearch } from "@/components/glossary/GlossarySearch";
import { SectionShell } from "@/components/story-c/SectionShell";

export function GlossarySection() {
  return (
    <SectionShell id="glossary" number="27" eyebrow="Glossary" title="Every word, in plain language"
      intro="Search by term or by anything in the definition.">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6"><GlossarySearch idPrefix="section-glossary" columns /></div>
    </SectionShell>
  );
}
