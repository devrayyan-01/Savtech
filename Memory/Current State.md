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

The homepage introduces the agency and its branding, websites, apps, marketing and AI work. Its bright lime ring and accretion disk are sampled from the original black-hole artwork. The disk turns gently, sparse highlights remain, and displaced grains brighten locally as the pointer moves. Reduced motion holds a still image. Both themes use #BFF45E. The hero actions use flat pills. Start a project focuses the brief input and View our work opens Selected work.

A slim, two-row stack and capabilities strip sits beneath the hero. Selected work presents the four portfolio projects in a curved, draggable gallery. Both loops have pause controls and respect reduced motion.

The two-line headline emphasizes “notice” and “use” in lime, using a lime underline on the light background. The supporting line reads “Branding, websites, apps and AI for growing businesses.” Each service pairs a client task with a short list of deliverables.

The mobile menu and planner use trigger-based 200 ms entrances and 160 ms exits. Desktop product cards move along the orbit and use a shared GSAP Flip ID for the laptop transition. Captions crossfade, while the mobile gallery follows the drag and resists overscroll at either end. Confirmed inquiries pulse once. The theme knob stretches along its travel.

The sticky header is a slim translucent capsule on a transparent wrapper. Its centered navigation highlights the section in view. The wordmark and hero use self-hosted Orbitron, with Space Grotesk for navigation and body text. The logo and controls sit at opposite ends. Phones expose the links through a centered Menu button.

Scroll handles follow Trivio’s narrow edge-reveal behavior. Pointer dragging and keyboard navigation are available. Forced-colors mode uses native scrollbars.
