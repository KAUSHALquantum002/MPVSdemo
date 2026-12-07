# Mixed-Precision Visual Shift

Interactive educational research exhibit explaining a VLM mixed-precision (FP16/NF4) allocation study under darkness/blur distribution shift.

## Run & Operate

- Web exhibit: workflow `artifacts/mpvs-exhibit: web` (served at `/`)
- `pnpm --filter @workspace/mpvs-exhibit run test` — unit tests (vitest, separate `vitest.config.ts`)
- `pnpm --filter @workspace/mpvs-exhibit run typecheck`
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Exhibit: React + Vite + Tailwind v4 + shadcn/ui + Recharts + Framer Motion, client-side only (no backend/DB by user requirement)
- API server scaffold exists but is unused by the exhibit

## Where things live

- `artifacts/mpvs-exhibit/src/data/` — every displayed number (source of truth); see the artifact README
- `artifacts/mpvs-exhibit/src/lib/calc.ts` — pure calculations (tested in `calc.test.ts`)
- `artifacts/mpvs-exhibit/src/components/evidence/` — evidence mode context, badges, hypothetical watermark
- `artifacts/mpvs-exhibit/src/components/sections/` — one component per story section

## Architecture decisions

- Evidence levels (measured / in_progress / hypothetical / planned) are carried on data records; default evidence mode is "actual" and hypothetical values only render inside `HypotheticalWatermark`.
- Experiment progress is derived only from `experimentProgress.ts`; "complete" requires status=completed AND full coverage.
- Final measured results go in `FINAL_RESULTS` (observedResults.ts); empty until inference finishes.

## User preferences

- Scientific honesty: never present hypothetical numbers as findings, never claim mixed precision improves accuracy, never imply corruption necessarily lowers accuracy.
- No real CelebA/COCO images; synthetic visuals only.

## Pointers

- Original full spec: `attached_assets/Pasted-Build-a-polished-interactive-responsive-educational-web_1796618024013.txt`
- See the `pnpm-workspace` skill for workspace structure
