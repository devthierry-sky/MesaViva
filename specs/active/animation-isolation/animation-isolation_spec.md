# animation-isolation - Intent and Specifications

## Summary
Prevent landing-page animation styles from leaking beyond the reveal component, while preserving the existing splash, reveal, parallax, and pricing interactions.

## Problem
The reveal CSS targets every element with `data-reveal`, regardless of ownership. This allows unrelated elements using the same data attribute to inherit opacity and transform rules. The landing page's animations also need to remain independently functional when exercised together.

## Scope
- Scope reveal-state CSS to the `RevealOnScroll` component.
- Verify the splash/WebGL, reveal transitions, parallax layers, and all three pricing hover states continue to work together.

## Out of Scope
- Changing animation timing, easing, visual design, or the splash exit mechanism.
- Reworking the parallax implementation or pricing hover component.
- Adding dependencies or replacing any animation.

## Constraints
- Keep the splash's independent timer, skip button, SVG logo, and WebGL effect intact.
- Keep reveal behavior, one-shot observation, reduced-motion handling, and responsive layout intact.
- Keep parallax and original pricing hover implementation intact.
- Avoid shared animation state and global selectors that affect unrelated elements.

## Success Criteria
- An unrelated element with `data-reveal` but without the reveal component's class receives no reveal-specific styles.
- `RevealOnScroll` still animates its content from opacity 0 / translateY(20px) to opacity 1 / translateY(0) with the existing duration, easing, and delays.
- The splash exits automatically and via skip; reveal and pricing animations remain available.
- Parallax layers move at different rates during page scrolling and remain stationary under reduced motion.
- The original hover effect responds on Start 3D, Pro Imersivo, and Enterprise.
- TypeScript, build, and lint checks complete with no new errors.

## Decisions
- The only production change should be a component-scoped reveal selector and matching root class; preserve all animation behavior and timings.
- Browser regression checks are the behavioral test because the repository has no configured component or browser test runner.

## Open Questions
