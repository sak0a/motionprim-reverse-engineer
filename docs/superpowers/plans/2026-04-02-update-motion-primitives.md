# Update Motion Primitives Components

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Update the original motion-primitives components to the latest upstream versions and propagate any behavioral changes to the cloned (no-framer-motion) implementations.

**Architecture:** The project has two mirrored component sets: `src/components/original/` (copy-pasted from upstream motion-primitives) and `src/components/cloned/` (reverse-engineered without framer-motion). We update originals first, then port behavioral changes to clones.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS v4, motion (framer-motion), Web Animations API (cloned)

---

## Diff Summary

After comparing all 10 components against the latest `main` branch of `ibelick/motion-primitives`, here is the result:

### Unchanged (8 of 10 - no action needed)
- `text-effect.tsx` - identical
- `text-morph.tsx` - identical
- `text-shimmer.tsx` - identical
- `text-roll.tsx` - identical
- `text-loop.tsx` - identical
- `text-shimmer-wave.tsx` - identical
- `animated-number.tsx` - identical
- `sliding-number.tsx` - identical

### Changed (2 of 10)

**1. `text-scramble.tsx`** - State management refactored (behavioral fix):
- Old: `const [displayText, setDisplayText] = useState(children)` — if `children` prop changes mid-scramble or after a scramble, the display stays stale
- New: `const [scrambledText, setScrambledText] = useState<string | null>(null)` + `const displayText = scrambledText ?? children` — display always falls back to current `children` when not actively scrambling
- At scramble end: old does `setDisplayText(text)`, new does `setScrambledText(null)` (delegates to fallback)

**2. `morphing-dialog.tsx`** - Cosmetic only:
- Added `'use client';` directive at top
- Changed import path `@/hooks/useClickOutside` (upstream path) vs our `@/lib/useClickOutside` — keep our path

---

## File Structure

**Files to modify:**
- `src/components/original/text-scramble.tsx` — update state pattern
- `src/components/original/morphing-dialog.tsx` — add `'use client';` directive
- `src/components/cloned/text-scramble.tsx` — port the nullable-state pattern
- `package.json` — update `motion` dependency to latest

**Files unchanged:** All other original and cloned components remain as-is.

---

### Task 1: Update npm dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Update the `motion` package to latest**

```bash
cd /Users/laurinfrank/Library/CloudStorage/Dropbox/Code/Web/motionprim-reverse-engineer
npm update motion
```

- [ ] **Step 2: Verify the app builds**

Run: `npm run build`
Expected: Successful build with no errors

---

### Task 2: Update original text-scramble.tsx

**Files:**
- Modify: `src/components/original/text-scramble.tsx:33-35`

- [ ] **Step 1: Replace state initialization**

In `src/components/original/text-scramble.tsx`, change:

```tsx
  const [displayText, setDisplayText] = useState(children);
  const [isAnimating, setIsAnimating] = useState(false);
  const text = children;
```

to:

```tsx
  const [scrambledText, setScrambledText] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const text = children;
  const displayText = scrambledText ?? children;
```

- [ ] **Step 2: Update scramble function — in-progress setter**

In the same file, change:

```tsx
      setDisplayText(scrambled);
```

to:

```tsx
      setScrambledText(scrambled);
```

- [ ] **Step 3: Update scramble function — completion reset**

Change:

```tsx
        setDisplayText(text);
```

to:

```tsx
        setScrambledText(null);
```

- [ ] **Step 4: Verify the app builds**

Run: `npm run build`
Expected: Successful build with no errors

---

### Task 3: Update original morphing-dialog.tsx

**Files:**
- Modify: `src/components/original/morphing-dialog.tsx:1`

- [ ] **Step 1: Add 'use client' directive**

Add `'use client';` as the first line of `src/components/original/morphing-dialog.tsx`, before the existing imports. The file currently starts with `import React, {` — prepend:

```tsx
'use client';

import React, {
```

Note: Do NOT change the `useClickOutside` import path — keep `@/lib/useClickOutside` since that's where the hook lives in this project.

- [ ] **Step 2: Verify the app builds**

Run: `npm run build`
Expected: Successful build with no errors

---

### Task 4: Port text-scramble changes to cloned version

**Files:**
- Modify: `src/components/cloned/text-scramble.tsx:28-30`

- [ ] **Step 1: Replace state initialization**

In `src/components/cloned/text-scramble.tsx`, change:

```tsx
  const [displayText, setDisplayText] = useState(children)
  const [isAnimating, setIsAnimating] = useState(false)
  const text = children
```

to:

```tsx
  const [scrambledText, setScrambledText] = useState<string | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const text = children
  const displayText = scrambledText ?? children
```

- [ ] **Step 2: Update scramble function — in-progress setter**

Change:

```tsx
      setDisplayText(scrambled)
```

to:

```tsx
      setScrambledText(scrambled)
```

- [ ] **Step 3: Update scramble function — completion reset**

Change:

```tsx
        setDisplayText(text)
```

to:

```tsx
        setScrambledText(null)
```

- [ ] **Step 4: Verify the app builds**

Run: `npm run build`
Expected: Successful build with no errors

---

### Task 5: Smoke test

- [ ] **Step 1: Run dev server and verify both pages work**

Run: `npm run dev`

Manually check:
- `/` (Original page) — TextScramble demo works, click "Scramble Again"
- `/cloned` (Cloned page) — TextScramble demo works, click "Scramble Again"
- MorphingDialog on both pages opens/closes correctly
