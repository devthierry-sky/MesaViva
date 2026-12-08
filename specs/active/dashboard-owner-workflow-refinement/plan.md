# Implementation Plan - dashboard-owner-workflow-refinement

## Summary
Improve the existing dashboard interactions, make dish creation traceable and reliable, and expose the authenticated restaurant's real public menu and QR workflow.

## Approach
1. Reproduce and trace the dish-creation request through form validation, server action, session/role checks, Supabase inserts, image processing, storage uploads, and public-menu filtering. Confirm the exact failure before changing persistence behavior.
2. Keep the existing schema and product asset pipeline. Replace opaque query-string notices with an accessible action result, pending/duplicate-submit handling, correct availability input, and a refreshed listing after successful persistence.
3. Reuse the restaurant slug and existing public menu/QR components for customer preview and QR actions.
4. Add restrained, dashboard-local transitions for sidebar, navigation, controls, and transient feedback; preserve the current palette and implement reduced-motion behavior.
5. Validate with typecheck, lint, build, browser breakpoints/interactions, and an authenticated persistent create test if a safe test account/data path is available.

## Execution Constraints
- Preserve the current Next.js app-router architecture and consult the installed Next.js documentation for any API used.
- Do not weaken restaurant membership checks, role authorization, or RLS/storage policies.
- Keep expected errors explicit and show success only after the product and assets are committed.
- Avoid writes to real restaurant data unless a safe, clearly identified test path is available; clean up only test data created for this task.
- Keep animations scoped to dashboard components and respect `prefers-reduced-motion`.
- Make minimal changes; do not alter landing-page animations or public menu design.

## Tasks
- [!] Trace and reproduce the product create failure; document the evidence and exact failing stage. The flow was traced, but `/dashboard` redirects to `/login` without an authenticated test session; the actual persistence failure remains unconfirmed.
- [!] Implement field validation, actionable action results, pending/duplicate-submit handling, availability selection, and list revalidation. Static checks pass, but database persistence, category/assets, and public visibility could not be verified without a safe authenticated test account.
- [/] Add the real public-menu preview action and improve QR download/print feedback. The QR encodes the real published-menu URL and the route/build checks pass; actual PNG/print interaction remains untested because the dashboard requires authentication.
- [/] Refine dashboard navigation, mobile drawer, disclosure feedback, and control transitions with reduced-motion support. Implementation is in place; authenticated visual interaction checks remain blocked.
- [!] Static checks pass: TypeScript, production build, focused tests, and diff check; lint reports two existing `<img>` optimization warnings. The local shell harness passed at 1440px, 1024px, and 390px, but authenticated dashboard flows and live persistence remain unverified.
- [x] Add a selected-image preview, explicit JPEG/PNG/WebP and 900 KB validation, and stage-specific Storage errors while keeping technical diagnostics in server logs. Five focused tests pass.
- [!] Confirm the remote bucket/policies and perform authenticated JPEG/PNG/WebP upload, retrieval, database-reference, and display checks only through a safe test restaurant. Blocked: no authenticated test session or verified remote Storage access is available; no remote policies or data were changed.
- [x] Run focused validation for file-size/type/error mapping and rerun TypeScript, lint, production build, and diff checks. Build output was isolated from the active dev server with a temporary distDir that was removed afterward.

## Validation Strategy
- Run `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
- Inspect and exercise the mobile sidebar, route selection, form validation, loading/error/success states, and QR actions in a browser at desktop, tablet, and phone widths; check no horizontal overflow.
- Confirm reduced-motion disables or minimizes transitions without hiding content.
- Submit valid and invalid dish forms under an authenticated test membership; verify persisted product/category/assets and availability-filtered public menu. If no safe authenticated database session exists, report that end-to-end persistence could not be exercised rather than claiming success.
- Verify the QR points to `/menu/{slug}?origem=qr`, PNG downloads, and print invokes the browser print dialog using the same actual public menu.

## Risks / Follow-ups
- The original product-creation failure remains unconfirmed. The create action now returns stage-specific validation/error feedback, but a safe authenticated reproduction is required to attribute the original failure.
- Supabase environment variables may point to a shared/production project; avoid creating test records there without an explicit safe test account/path.
- Dashboard browser checks require authentication; visual checks may need to distinguish public-shell behavior from owner-only routes if no session is available.
- The dashboard implementation and static build are complete, but live create, upload, QR export/print, and responsive interaction checks remain open until an authenticated safe test session is available.
