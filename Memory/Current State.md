---
type: current-state
project: "Savtech"
updated: 2026-12-02
---

# Savtech Current State

## Verified state

The Next.js production build and TypeScript check pass. Browser checks cover particle scattering and return, product rotation, navigation and Back, four product routes, mobile layout, planner edits and downloads, and both inquiry paths. The inquiry checks used an isolated store.

## Integration

The rule-based planner runs locally. The owner will connect the Sav Live widget later.

## Docker

Docker Compose serves the site at http://127.0.0.1:4390. The image runs as a non-root user. A test inquiry persisted across container replacement in an isolated Compose volume. The browser suite also passed against the Docker preview.

## Visual design

The homepage shows the full particle black hole above “Most agencies sell decks. We ship software.” The project question and input occupy the following section. Grains assemble on entry, scatter around the pointer and spring home using the earlier preview’s movement. Both themes draw the same acid-lime particles (#C7F36A). Reduced motion uses a still frame, and CSS supplies the fallback artwork. The fixed star field continues through the studio, portfolio and product pages.

The sticky header is a slim translucent capsule on a transparent wrapper. Its centered navigation highlights the section in view. The wordmark and hero use self-hosted Orbitron, with Space Grotesk for navigation and body text. The logo and controls sit at opposite ends. Phones expose the links through a centered Menu button.

Scroll handles follow Trivio’s narrow edge-reveal behavior. Pointer dragging and keyboard navigation are available. Forced-colors mode uses native scrollbars.
