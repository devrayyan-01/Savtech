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

The centered black hole uses a transparent WebGL particle field with a smaller footprint. The dark theme uses luminous grains, and the light theme uses graphite grains on the page background. Both respond with the same lime pointer glow. Reduced motion uses a still frame, and the CSS artwork provides a fallback when WebGL is unavailable. The fixed star field continues through the studio, portfolio and product pages.

The sticky header is a slim translucent capsule on a transparent wrapper. Its centered navigation highlights the section in view. The wordmark and hero use self-hosted Orbitron, with Space Grotesk for navigation and body text. The logo and controls sit at opposite ends. Phones expose the links through a centered Menu button.
