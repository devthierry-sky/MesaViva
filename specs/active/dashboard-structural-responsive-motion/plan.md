# Implementation Plan - dashboard-structural-responsive-motion

## Summary
Remove the dashboard's structural and prerender warnings, then synchronize desktop sidebar resizing and mobile drawer motion without changing business behavior.

## Approach
1. Use the installed Next.js 16.4 docs to resolve request-time clock access, Server Action form attributes, and global smooth-scroll behavior.
2. Replace the nested dashboard brand anchors with one accessible home link, and remove only the form override that conflicts with React's Server Action handling.
3. Keep the date-window calculation request-time within its existing Suspense boundary; leave QR telemetry in its client effect.
4. Animate the sidebar grid width, label visibility, and icon alignment as one dashboard-scoped transition; keep labels non-wrapping and clipped during collapse.
5. Lock and restore body scrolling while the existing mobile drawer is open; preserve close-on-route and overlay behavior.
6. Validate static checks and run desktop/tablet/390px browser checks, including hydration warnings and overflow where an authenticated dashboard can be accessed.

## Execution Constraints
- Keep the dashboard's existing layout, forest-green palette, routes, authentication, and feature behavior.
- Do not alter landing-page animations, splash, parallax, or pricing card hover.
- Do not add a dependency, broadly force dynamic rendering, or suppress hydration warnings.
- Use local Next.js documentation and avoid `method` / `encType` overrides on Server Action forms.
- Avoid changing unrelated pre-existing dashboard changes in the worktree.

## Tasks
- [x] Fix Brand nesting, root scroll metadata, and Server Action form attributes in both image forms.
- [x] Defer the dashboard's `Date.now()` cutoff using `io()` inside the existing Suspense subtree; the remaining clock reads are in a client effect.
- [x] Synchronize desktop sidebar/content width and label/icon transitions; keep labels non-wrapping and clipped during collapse.
- [x] Lock mobile background scroll while the drawer is open; preserve close-on-route/outside click and add Escape handling.
- [!] TypeScript, production build, focused tests, and diff check pass; lint has two `<img>` optimization warnings. A local shell harness (not an authenticated dashboard) was checked at 1440px, 1024px, and 390px with no horizontal overflow or console warnings; live authenticated flows remain blocked by login.
- [!] Before/after Chrome traces were recorded on a 12-card local harness at 1440px. At 1x and 4x CPU throttling, hover windows retained ~22 BeginFrames per 300ms with a maximum interval near 13.5ms; layout/paint remained present because the content grid must resize. No app-JavaScript long task was identified, and the traces did not prove a measurable frame-rate improvement over baseline; the reported 30 FPS issue was not reproduced.
- [x] Correct the restaurant logo framing using a square, centered `object-contain` image; a wide test logo remained undistorted. The collapsed/expanded sidebar ellipsizes long names, keeps labels non-wrapping, and exposes hidden text to assistive technology while the mobile drawer is closed.
- [x] Keep the request-time dashboard period calculation inside the existing Suspense subtree after `io()` in the shared authenticated context. The production build completed with no `Date.now()` prerender warning; authenticated runtime logs could not be checked.
- [x] Re-run TypeScript, lint, build, diff checks, and browser layout/console checks. Mobile drawer open/overlay-close and body scroll lock/restore were verified at 390px; desktop hover and keyboard-focus expansion were checked separately.

## Validation Strategy
- Run `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `git diff --check`.
- Search source for `Date.now()` and inspect each remaining call site.
- Inspect the live rendered dashboard DOM for nested anchors and React/Next console warnings after navigation.
- At desktop, tablet, 390px, and a narrow phone width, repeatedly expand/collapse the sidebar; measure `scrollWidth`, verify label visibility/ellipsis and content width, and open/close the mobile drawer including background-scroll behavior.
- If login is required and no safe authenticated session is available, document that owner-only browser checks (including create/upload/QR) could not be exercised; do not create real Supabase test data.

## Risks / Follow-ups
- No authenticated dashboard browser session is currently known, which may block runtime checks of owner-only routes and image uploads.
- Next.js 16.4 enables Cache Components; use `io()` only for the time-dependent dashboard subtree and keep it beneath the existing Suspense boundary.
- Existing unsaved work from the previous dashboard task is present and must remain intact.
- In development, unauthenticated direct navigation to `/dashboard` caused Next's instant-UI prefetch validation to log `Could not validate instant` because the protected route redirects with `NEXT_REDIRECT`; the expected login redirect worked, and this diagnostic was not changed without authenticated reproduction.
