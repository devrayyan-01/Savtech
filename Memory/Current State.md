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

The homepage headline “Software that earns its place.” sits over an edge-to-edge particle black hole. The project question and input occupy the following section. Grains assemble on entry, scatter around the pointer and spring home. Both themes draw the same acid-lime particles (#C7F36A) with pale glints and soft halos. Reduced motion uses a still frame, and CSS supplies the fallback artwork. The fixed star field continues through the studio, portfolio and product pages.

The mobile menu and planner use trigger-based 200 ms entrances and 160 ms exits. Selected work rows enter 30 ms apart. Desktop product cards move along the orbit and use a shared GSAP Flip ID for the laptop transition. Captions crossfade, while the mobile gallery follows the drag and resists overscroll at either end. Confirmed inquiries pulse once. The theme knob stretches along its travel.

The sticky header is a slim translucent capsule on a transparent wrapper. Its centered navigation highlights the section in view. The wordmark and hero use self-hosted Orbitron, with Space Grotesk for navigation and body text. The logo and controls sit at opposite ends. Phones expose the links through a centered Menu button.

Scroll handles follow Trivio’s narrow edge-reveal behavior. Pointer dragging and keyboard navigation are available. Forced-colors mode uses native scrollbars.
