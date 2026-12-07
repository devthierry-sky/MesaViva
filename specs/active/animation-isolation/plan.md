# Implementation Plan - animation-isolation

## Summary

Narrow reveal CSS to its owning component and run an integrated browser regression for all existing landing-page animations.

## Approach

Capture the current selector leak in the browser, then add a stable class to `RevealOnScroll` and scope its normal and reduced-motion selectors to that class. Re-test the leak and all animation systems without modifying their logic.

## Execution Constraints

- Preserve unrelated dirty worktree changes.
- Do not modify the splash, parallax, pricing, or page composition.
- Keep the reveal's opacity, transform, timing, delay, observer behavior, and reduced-motion semantics unchanged.

## Tasks

- [x] Reproduce the unscoped selector leak and record baseline animation behavior.
- [x] Scope reveal selectors to `RevealOnScroll` and verify the isolated element remains unaffected.
- [x] Run combined browser checks for splash, reveals, parallax, pricing hover, reduced motion, and mobile overflow.
- [x] Run TypeScript, production build, and lint; review the final diff.

## Validation Strategy

- Browser: inject an unrelated `data-reveal` node and compare computed styles before/after; record reveal transition events; verify splash auto-dismissal and skip; measure both parallax transforms at multiple scroll positions; move the pointer over each plan; check mobile horizontal overflow and reduced motion.
- Project checks: `npx tsc --noEmit`, `npm run build`, and `npm run lint`.
- Review only the intended changes in `RevealOnScroll.tsx` and `globals.css`, plus the active SPAR spec and plan.

## Risks / Follow-ups

- The Hero's initial reveal completes beneath the opaque splash. It remains an independent reveal and later sections animate on scroll; coordinating its start with splash dismissal would introduce coupling and is out of scope.
- The dev server initially served stale, unscoped CSS from its persistent Turbopack cache. Restarting the repository's Next dev server and removing only its versioned cache restored source-to-bundle parity.
- Lint passes with two existing `@next/next/no-img-element` warnings in `src/components/dashboard/DashboardShell.tsx`; they are unrelated and were left unchanged.
