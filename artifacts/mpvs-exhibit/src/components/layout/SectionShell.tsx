import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  id: string;
  index: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Exhibit "room": numbered placard + heading + content. */
export function SectionShell({ id, index, eyebrow, title, lede, children, className }: Props) {
  const reduce = useReducedMotion();
  const hid = id + "-heading";
  return (
    <section id={id} aria-labelledby={hid} className={cn("relative border-t border-border/60 py-20 sm:py-28", className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.header
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
          className="mb-10 grid gap-4 md:grid-cols-[7rem_1fr]"
        >
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <span className="block text-3xl font-bold tracking-normal text-foreground/25 sm:text-4xl">{index}</span>
            {eyebrow}
          </div>
          <div>
            <h2 id={hid} className="font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              {title}
            </h2>
            {lede ? <div className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">{lede}</div> : null}
          </div>
        </motion.header>
        {children}
      </div>
    </section>
  );
}
