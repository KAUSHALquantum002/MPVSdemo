import { useId } from "react";
import type { CorruptionKind } from "@/data/types";

/** Abstract geometric face (synthetic — never a dataset image). Corruption applied via SVG filters. */
export function SyntheticFace({
  kind = "clean", value = null, glasses = true, hat = false, className, label,
}: { kind?: CorruptionKind; value?: number | null; glasses?: boolean; hat?: boolean; className?: string; label?: string }) {
  const uid = useId().replace(/:/g, "");
  const f = `f-${uid}`;
  const darkness = kind === "darkness" && value !== null ? value : 1;
  // Scale blur radius for a 200px illustration so small radii stay visible.
  const blur = kind === "gaussian_blur" && value !== null ? value * 2.2 : 0;
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={label ?? "Synthetic geometric face illustration"} className={className}>
      <defs>
        <filter id={f} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={blur} />
          <feComponentTransfer>
            <feFuncR type="linear" slope={darkness} />
            <feFuncG type="linear" slope={darkness} />
            <feFuncB type="linear" slope={darkness} />
          </feComponentTransfer>
        </filter>
      </defs>
      <g filter={`url(#${f})`}>
        <rect width="200" height="200" fill="#e9d8c4" />
        <rect y="140" width="200" height="60" fill="#7aa6b8" />
        <circle cx="160" cy="40" r="18" fill="#f2c86b" />
        <path d="M60 200 Q100 150 140 200Z" fill="#3f6f86" />
        <ellipse cx="100" cy="98" rx="42" ry="52" fill="#c98f6b" />
        <path d="M58 86 Q100 30 142 86 Q130 60 100 58 Q70 60 58 86Z" fill="#3b2a24" />
        {hat ? <><rect x="52" y="44" width="96" height="14" rx="4" fill="#b8434f" /><path d="M66 46 Q100 6 134 46Z" fill="#b8434f" /></> : null}
        <circle cx="84" cy="96" r="4" fill="#1f1a17" />
        <circle cx="116" cy="96" r="4" fill="#1f1a17" />
        {glasses ? (
          <g fill="none" stroke="#1f2b3a" strokeWidth="3.5">
            <rect x="70" y="86" width="26" height="20" rx="6" />
            <rect x="104" y="86" width="26" height="20" rx="6" />
            <path d="M96 95 L104 95" />
          </g>
        ) : null}
        <path d="M86 124 Q100 136 114 124" fill="none" stroke="#7a2f2f" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}
