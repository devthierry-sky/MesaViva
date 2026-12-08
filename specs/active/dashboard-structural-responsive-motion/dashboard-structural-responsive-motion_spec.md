# dashboard-structural-responsive-motion - Intent and Specifications

## Summary
Fix structural React/Next.js warnings in the existing MesaViva 3D dashboard and make its desktop sidebar and mobile drawer transitions smooth, synchronized, and responsive.

## Problem
The dashboard reports invalid nested links, unstable time access during prerendering, a form configuration warning, and a Next.js scroll-behavior warning. The sidebar also changes its layout abruptly, can break labels while resizing, and does not prevent background scrolling when its mobile drawer is open.

## Scope
- Correct the dashboard logo navigation so the rendered HTML contains no nested anchors while preserving its route and accessible name.
- Find request-time and client-only clock reads; use the narrowest compatible Next.js 16 rendering behavior for any server timestamp that runs during prerendering.
- Align Server Action forms with React's supported form attributes without breaking multipart image uploads.
- Declare smooth document scrolling using the Next.js 16 root HTML attribute.
- Refine dashboard-only sidebar width, text, navigation, and content transitions; prevent word wrapping, clipping artifacts, and horizontal overflow.
- Preserve the mobile drawer, close-on-navigation/outside-click behavior, and existing dashboard functionality while locking background scroll when open.
- Validate the dashboard at desktop, tablet, and 390px mobile widths, and run TypeScript, lint, and production build checks.

## Out of Scope
- Rebuilding the dashboard or changing its visual identity, routes, authentication, permissions, data model, or business workflows.
- Changes to landing-page splash, parallax, text reveals, or pricing hover animations.
- Broadly forcing unrelated pages into dynamic rendering or hiding warnings with hydration suppressions.
- Adding dependencies or replacing the existing navigation and form architecture.

## Constraints
- Follow the installed Next.js version's local documentation, especially Cache Components, request-time APIs, forms, and scroll behavior.
- Keep server/client responsibilities and authentication boundaries intact.
- Keep motion local to the dashboard, within 250–350ms, and respect `prefers-reduced-motion`.
- Preserve text legibility, keyboard access, and valid semantic HTML across sidebar states.

## Success Criteria
- The DashboardShell brand link renders a single anchor with a valid destination and accessible label.
- No request-time `Date.now()` is read during prerendering; client-only telemetry stays client-only.
- Server Action forms do not specify unsupported `method`/`encType` overrides, and file upload still uses the action's FormData.
- The root HTML marks its existing smooth-scroll behavior with `data-scroll-behavior="smooth"`.
- Sidebar and content resize together without abrupt width changes, clipped partial words, broken labels, or overlap.
- The mobile drawer opens/closes smoothly, closes on route selection or outside click, and prevents background scrolling while open.
- TypeScript, lint, and build pass. Browser checks cover logged-out routing and available dashboard/public UI; authenticated mutations are explicitly reported if no safe test session exists.

## Decisions
- Use only the narrowest dynamic rendering boundary required for the dashboard's request-time period cutoff; do not make all dashboard routes dynamic.
- Keep the dashboard's existing responsive drawer architecture and use CSS transitions instead of adding an animation library.
- Keep `Date.now()` in the QR access reporter inside its existing client effect.

## Open Questions
- A safe authenticated test account is not known to be available; live owner-only interactions and image uploads may not be testable in this session.
