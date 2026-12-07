// Cross-route anchor navigation: remembers a target id while routing back to "/".
let pending: string | null = null;

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  return true;
}

export function setPendingAnchor(id: string | null) {
  pending = id;
}

export function consumePendingAnchor(): string | null {
  const p = pending;
  pending = null;
  return p;
}
