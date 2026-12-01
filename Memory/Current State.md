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

The homepage uses a centered black-hole image with animated grains. The fixed star field continues through the studio, portfolio and product pages. The floating header includes a lime light-mode switch. Browser verification confirmed the theme preference survives navigation and reload, and the contact form follows it.
