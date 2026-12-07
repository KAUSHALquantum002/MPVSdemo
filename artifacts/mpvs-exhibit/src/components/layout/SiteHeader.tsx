import { useState } from "react";
import { Link, useLocation } from "wouter";
import { BookOpen, Compass, Menu, X } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { PROJECT } from "@/data/project";
import { cn } from "@/lib/utils";
import { EvidenceModeControl } from "./EvidenceModeControl";
import { useAnchorNav } from "./useAnchorNav";

const ANCHORS = [
  { label: "Overview", id: "overview" },
  { label: "Model", id: "model" },
  { label: "Data", id: "data" },
  { label: "Experiment", id: "pilot" },
  { label: "Evidence", id: "evidence-demo" },
] as const;

export function SiteHeader({ onOpenGlossary }: { onOpenGlossary: () => void }) {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const go = useAnchorNav();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const onStory = location === "/";

  const navItem = "rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const click = (id: string) => { setOpen(false); go(id); };

  const items = (
    <>
      {ANCHORS.map((a) => (
        <button key={a.id} type="button" className={navItem} onClick={() => click(a.id)} data-testid={"link-nav-" + a.id}>{a.label}</button>
      ))}
      <Link href="/explorer" onClick={() => setOpen(false)} className={cn(navItem, location === "/explorer" && "text-foreground")} data-testid="link-nav-explorer">Results Explorer</Link>
      <button type="button" className={navItem} onClick={() => click("reproducibility")} data-testid="link-nav-reproducibility">Reproducibility</button>
      <button type="button" className={cn(navItem, "inline-flex items-center gap-1.5")} onClick={() => { setOpen(false); onOpenGlossary(); }} data-testid="button-open-glossary">
        <BookOpen className="h-3.5 w-3.5" aria-hidden /> Glossary
      </button>
    </>
  );

  return (
    <header className="no-print sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="link-home">
          <span aria-hidden className="flex gap-0.5">
            <span className="h-4 w-1.5 rounded-sm bg-vision" />
            <span className="h-4 w-1.5 rounded-sm bg-connector" />
            <span className="h-4 w-1.5 rounded-sm bg-language" />
          </span>
          <span className="font-serif text-base font-semibold tracking-tight">{PROJECT.title}</span>
        </Link>
        <nav aria-label="Primary" className="ml-4 hidden items-center gap-0.5 xl:flex">{items}</nav>
        <div className="ml-auto flex items-center gap-2">
          <div role="group" aria-label="Navigation mode" className="hidden rounded-full border border-border p-0.5 sm:flex">
            <Link href="/" className={cn("rounded-full px-3 py-1 text-xs font-medium", onStory ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")} aria-current={onStory ? "page" : undefined} data-testid="link-mode-story">Guided Story</Link>
            <Link href="/explorer" className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium", !onStory ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")} aria-current={!onStory ? "page" : undefined} data-testid="link-mode-explorer"><Compass className="h-3 w-3" aria-hidden />Experiment Explorer</Link>
          </div>
          <button type="button" className="rounded-md p-2 xl:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)} data-testid="button-mobile-menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <div className="border-t border-border/50 bg-card/50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <EvidenceModeControl />
          <p className="hidden font-mono text-[11px] text-muted-foreground md:block">Default view shows only measured or in-progress project evidence.</p>
        </div>
      </div>
      {open ? (
        <nav id="mobile-nav" aria-label="Primary mobile" className="flex flex-col gap-1 border-t border-border bg-background px-4 py-3 xl:hidden">
          {items}
          <div className="mt-2 flex gap-2 sm:hidden">
            <Link href="/" onClick={() => setOpen(false)} className="flex-1 rounded-md border border-border px-3 py-2 text-center text-sm">Guided Story</Link>
            <Link href="/explorer" onClick={() => setOpen(false)} className="flex-1 rounded-md border border-border px-3 py-2 text-center text-sm">Experiment Explorer</Link>
          </div>
        </nav>
      ) : null}
      {onStory ? (
        <motion.div aria-hidden style={{ scaleX: reduce ? scrollYProgress : scaleX }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-vision via-connector to-language" />
      ) : null}
    </header>
  );
}
