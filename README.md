# Motion Primitives — Reverse Engineer

A hands-on study project that reverse-engineers [Motion Primitives](https://motion-primitives.com/) components from scratch using React, TypeScript, Tailwind CSS v4, and the [Motion](https://motion.dev/) library.

Each component lives in two versions side-by-side:

| Path | Purpose |
|------|---------|
| `src/components/original/` | Reference implementation (Motion Primitives source) |
| `src/components/cloned/` | Hand-written recreation built without looking at the source |

## Components covered

- `animated-number` — smooth number transitions
- `border-trail` — animated glowing border
- `morphing-dialog` — layout-morphing modal
- `sliding-number` — digit-slot counter
- `text-effect` — per-character entrance animations
- `text-loop` — auto-cycling text carousel
- `text-morph` — blurry text morphing
- `text-roll` — slot-machine text swap
- `text-scramble` — randomized character scramble reveal
- `text-shimmer` / `text-shimmer-wave` — gradient shimmer overlays

## Stack

- React 18 + TypeScript
- Tailwind CSS v4 (Vite plugin)
- [Motion](https://motion.dev/) v12
- Vite 7

## Getting started

```bash
bun install
bun run dev
```

Open `http://localhost:5173` and compare original vs. cloned side by side.
