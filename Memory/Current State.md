---
type: current-state
project: "Savtech"
updated: 2026-12-03
---

# Savtech Current State

## Verified state

The Next.js production build and TypeScript check pass. Browser checks cover particle scattering and return, gallery movement and product navigation, four product routes, mobile layout, planner edits and downloads, and both inquiry paths. The inquiry checks used an isolated store.

## Integration

The rule-based planner runs locally. The owner will connect the Sav Live widget later.

## Docker

Docker Compose serves the site at http://127.0.0.1:4390. The image runs as a non-root user. A test inquiry persisted across container replacement in an isolated Compose volume. The browser suite also passed against the Docker preview. The public testing preview uses the same image, a separate inquiry volume and a temporary HTTPS tunnel. Docker, the laptop and its internet connection must stay online.

## Visual design

The homepage introduces the agency and its branding, websites, apps, marketing and AI work. Its lime grain field uses the earlier diagonal black-hole artwork chosen in the homepage screenshot. Moving the pointer locally scatters and brightens the grain texture. Reduced motion holds a still image. Both themes use #B5F52E, sampled from the primary button in the Nexora reference. The dark surfaces use near-black and forest green, and the light surfaces use ivory with dark ink. The product previews use their original dashboard colors. The hero actions use flat pills. Start a project focuses the brief input and View our work opens Our Projects.

A slim strip below the hero shows technologies and capabilities in matching solid type. Hover or keyboard focus pauses the strip. This replaces its separate pause button. Our Projects shows one dashboard at a time. The first chapter introduces Trivio by shape and name before revealing its dashboard. Between products the dashboard recedes and a rotating outline morphs through a circle, rounded square, rounded triangle and bloom. This supersedes the curved dashboard rail. Both sections respect reduced motion.

The screenshot-based field supersedes the 93-frame GIF treatment. Stable grains sample the original slanted disk. Adjacent grains lift and fall together in a traveling wave. The irregular grain positions avoid fixed rows. Grains use a uniform 1.42-pixel minimum spacing in source samples and read their brightness directly from the artwork. The left shoulder carries the highlight while the right shoulder shows thinner strands. This replaces the mirrored geometry that duplicated a streak on the left and folded the wave at the crown. The hero uses the earlier fine grain diameter. Saturated cores brighten with the pointer, and faster sweeps carry the grains farther with eased acceleration and release. Both posters use the same sampling as the live hero. Density and opacity taper at the edges of the ring. On the ivory background, shaded green grains define the disk and scattered lime highlights catch the light. A short directional glow follows the cursor through existing grains. A stronger opening stays centered under a resting pointer, including during scrolling, while nearby grains continue moving. The brush reaches up to 89 CSS pixels on desktop. Fast, straight swipes physically part the grains, which drift back within 350 milliseconds. Circular gestures carry a local wake without drawing a persistent channel. Scroll gently tilts the field, reduced motion draws a still frame, and unavailable WebGL uses matching theme-specific posters. Light-mode buttons use borderless fills and a visible keyboard focus outline.

Each product page opens with a short opacity fade and pairs its screenshot with an audience-specific overview, stack logos and a three-step workflow. The homepage stack strip uses text only. The gallery and product pages show native screenshots. Trivio and Sav Live have native light and dark captures. ERP uses the original Demo Distribution view with a summary of invoiced and paid amounts. The monitoring concept shows its original simulated feeds plus event counts by camera. The source captures are Trivio’s populated November portfolio workspace with its logo, task counts, deadlines and project progress, Sav Live’s six-thread sample inbox and Sav Tech ERP’s November 30 Demo Distribution dashboard. The live products have their own visual identities. Sav Live and Trivio stacks come from their application manifests, ERP from its active Frappe deployment records, and Object Detection from its Python project manifest. The vision dashboard is identified as a concept with simulated feeds.

Product figures use brand lime. Sav Live's five-minute local load test (Live Chat/docs/load-operations-2026-11-05.json) delivered all 3,000 messages in a run with 1,000 simulated visitor sessions. Trivio's four project views and two review outcomes are documented in its Current State and realtime review guide. ERP's six business sections and two separate company sites come from the deployed native Desk records. The four target classes and offline inference describe the local Object Detection prototype. These figures describe capabilities or scoped tests. Each product also has an illustrative productivity calculation with the assumed task times and weekly volume shown. Measured customer productivity gains still need before-and-after observations.

GSAP reveals the homepage brief, project gallery and agency sections as they enter view. Our Projects pairs each product’s headline with its dashboard in a scroll-controlled sequence. Each vertical wheel gesture in the pinned section plays a complete transition to the adjacent dashboard. Trackpad momentum stays within that transition. Scrolling backward retraces the four products. The gallery sizes the dashboard and its data strip within the height between the heading and progress line. Short viewports and reduced motion use a vertical list. Manual project selection is available. Product figures reveal together with their labels. Each numbered product workflow has lime nodes joined by a vertical track. GSAP draws the segments with scroll and eases in each step's copy. Reduced-motion and script-free views show the complete workflow.

The homepage headline reads “Your digital agency from brand to launch.” It emphasizes “digital agency” and “launch” in lime. The supporting line names brand strategy, websites, apps, growth marketing and AI automation. Each service pairs a client task with a short list of deliverables.

The mobile menu and planner use trigger-based 200 ms entrances and 160 ms exits. The portfolio gallery supports direct dragging, previous and next buttons, and left/right keyboard selection. Interface arrows use Its Hover geometry with focus and hover motion. Technology logos retain their product identities. Confirmed inquiries pulse once. The theme knob stretches along its travel.

The sticky header is a slim translucent capsule on a transparent wrapper. It links to Agency, Pricing and Contact Us. Pricing explains project-specific quotes and opens the brief builder. Contact opens the direct inquiry form. A shared lime pill glides across the centered navigation when a link is activated or scrolling changes the current section. Reduced motion changes the selection instantly. The wordmark and hero use self-hosted Orbitron, with Space Grotesk for navigation and body text. The logo and controls sit at opposite ends. Phones expose the links through a centered Menu button.

Scroll handles follow Trivio’s narrow edge-reveal behavior. Pointer dragging and keyboard navigation are available. Forced-colors mode uses native scrollbars.

The owner selected Scroll chapters for the homepage Services section. The eight service chapters show workflow artwork specific to each service, including a booking screen, a checkout, the Trivio dashboard and a deployment log. The highlighted step follows scroll progress. Eight panels slide over one another as the artwork settles, the previous panel recedes, and the lime progress line advances. Reduced motion uses a normal vertical list. The service index and scroll chapters remain available to compare at /services-preview and /services-preview/chapters.
