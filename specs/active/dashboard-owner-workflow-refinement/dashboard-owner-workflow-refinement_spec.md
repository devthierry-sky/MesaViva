# dashboard-owner-workflow-refinement - Intent and Specifications

## Summary
Refine the existing MesaViva 3D restaurant dashboard, make dish creation reliable and understandable, and provide direct access to the restaurant's real public menu and QR tools.

## Problem
Dashboard interactions feel abrupt, and the dish-creation workflow does not provide useful feedback for its Server Action outcomes. The create path depends on authenticated Supabase writes, image processing, and storage/database policies, so the actual persistence failure must be diagnosed rather than hidden by a success-shaped notice. Owners also need a clear route to preview the real customer menu and dependable QR sharing.

## Scope
- Refine dashboard navigation, responsive sidebar, controls, cards, menus, dialogs, and feedback transitions while preserving the existing visual identity and respecting reduced motion.
- Diagnose and fix dish creation end to end using the existing product, category, asset, authentication, and storage model.
- Provide field validation, actionable errors, saving feedback, duplicate-submit protection, availability selection, and a refreshed dish list after successful persistence.
- Add or clarify a dashboard action that opens the authenticated restaurant's actual published public menu.
- Improve the existing restaurant QR experience and verify that it uses the real public URL and supports PNG download and print/save-as-PDF.
- Preserve the existing public-menu experience and all unrelated dashboard and landing-page behavior.

## Out of Scope
- Rebuilding the dashboard or public menu.
- Replacing or duplicating the current Supabase schema, authentication model, image pipeline, public menu route, or QR library without evidence that it is necessary.
- Changes to the landing page or its animations.
- Adding mock products, demo data, or alternate customer-menu pages.
- Introducing dependencies solely for animation or QR behavior.

## Constraints
- Keep the dashboard's forest-green/light palette, typography, routes, and existing mobile/desktop structure.
- Preserve the current restaurant membership checks, Supabase RLS, `products`/`categories`/`product_assets` schema, image processing, and public menu route unless evidence proves a change is required.
- Do not report a product as created until the product and required assets persist and are visible to the correct restaurant.
- Keep all mutations scoped to the authenticated restaurant and retain existing role requirements.
- Use dashboard-scoped motion only, with subtle durations and `prefers-reduced-motion` support; do not modify landing-page animations.
- Do not add a dependency for transitions, forms, or QR functionality.

## Success Criteria
- Dashboard navigation and mobile sidebar transition smoothly; active navigation reflects the current route; controls retain visible focus and work with reduced motion.
- Dish creation validates required values, prevents duplicate submission, preserves entered values on failure, and surfaces specific understandable errors plus a success state only after persistence.
- A successful creation stores the dish in its selected category and stores its image/model assets; the management list refreshes without a manual page reload.
- Availability can be set at creation; the public menu shows only dishes allowed by the existing publication, category, and availability rules.
- The dashboard action opens `/menu/{authenticated restaurant slug}` rather than a demo/admin page.
- QR download and print/save-as-PDF work from the existing QR component and encode the correct public restaurant URL.
- TypeScript, build, lint, and desktop/tablet/mobile checks pass; any unavailable live-database/browser scenario is explicitly reported.

## Decisions
- Retain the current inline dish form and the shared customer-facing menu rather than adding a second preview page or duplicate workflow.
- Continue using the current QRCodeCanvas, photo-to-GLB processing, and restaurant asset storage flow unless reproduction identifies a concrete defect in them.
- Treat the exact persistence failure as unconfirmed until a complete create attempt or a directly attributable server/storage error provides evidence.

## Open Questions
- The precise runtime failure preventing dish persistence has not yet been reproduced; determine whether a safe authenticated test account and database test data are available before claiming an end-to-end create test.
