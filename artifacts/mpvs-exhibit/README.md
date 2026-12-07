# Mixed-Precision Visual Shift — interactive research exhibit

A client-side React + TypeScript + Vite site that explains a university research project on
FP16/NF4 precision allocation in a vision-language model under darkness and blur shift.
There is no backend, database, authentication, or in-browser inference.

## Run

On Replit: the **web** workflow runs the dev server; the preview shows the site at `/`.
To publish, use Replit's Publish button. The app builds to static files.

Locally (from the repository root, with pnpm installed):

```bash
pnpm install
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/mpvs-exhibit run dev     # dev server
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/mpvs-exhibit run build   # static build -> dist/public
pnpm --filter @workspace/mpvs-exhibit run test                          # unit tests (vitest)
pnpm --filter @workspace/mpvs-exhibit run typecheck
```

## Updating numbers

All displayed values live in `src/data/`. Components never hard-code project numbers.

| File | What it holds | Evidence level |
| --- | --- | --- |
| `project.ts` | Titles, milestones, safety checks, code map, fingerprint, limitations | mixed (per item) |
| `candidates.ts` | The eight candidates and measured weight bytes, caps, M1 audit | Measured |
| `datasets.ts` | POPE-COCO / CelebA facts, frozen conditions, manifest, answerability review | Measured |
| `observedResults.ts` | M3 pilot results and **`FINAL_RESULTS`** | Measured |
| `experimentProgress.ts` | Live prediction counts per candidate | In progress |
| `hypotheticalResults.ts` | Example final results used only for explanation | Hypothetical |
| `glossary.ts` | Glossary terms | — |

### Updating experiment progress

Edit `EXPERIMENT_PROGRESS.candidates` and `updatedAt` in `src/data/experimentProgress.ts`.
Totals, percentage, remaining predictions and the estimated GPU hours are computed from it.
The site calls the experiment complete only when `status` is `"completed"` **and** every
candidate has reached `totalPerCandidate`.

### Replacing hypothetical data with final results

When inference and analysis are complete, add `ResultPoint` records with
`evidence: "measured"` to `FINAL_RESULTS` in `src/data/observedResults.ts`.
Keep `hypotheticalResults.ts` only for the clearly labeled demo, or remove the demo once
real results are shown. Hypothetical values are always rendered inside
`HypotheticalWatermark` (purple border and "HYPOTHETICAL — NOT A PROJECT RESULT").

Missing hashes in `FINGERPRINT` (`project.ts`) are `null` and display as "Not loaded". Do not
fill them with invented values.

## Evidence mode

The default view shows actual project evidence only. Visitors can switch to the hypothetical
demo or to both. The choice is kept in the `?evidence=` URL parameter.

## Data safety

No CelebA or COCO images, private links, tokens, or prediction files are included. All
visuals are synthetic (SVG/CSS).
