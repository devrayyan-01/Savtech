export const products = [
  {
    slug: 'trivio',
    name: 'Trivio',
    category: 'Apps · Business Solutions',
    summary: 'From the first task to final review.',
    image: '/assets/trivio.webp',
    caption: 'Trivio workspace · Illustrative project data',
    detail: 'Plan projects, assign work and review submissions in a self-hosted team workspace. A teammate submits a snapshot of their work. The reviewer can give feedback on that version while the project board keeps the team’s progress visible.',
  },
  {
    slug: 'sav-live',
    name: 'Sav Live',
    category: 'Apps · Business Solutions',
    summary: 'One inbox for the conversation.',
    image: '/assets/sav-live.webp',
    caption: 'Illustrative conversation',
    detail: 'A live-chat platform for visitors and the support teams who answer them. A website visitor starts a conversation in the embedded widget. A support agent can read its history, add a private note and reply from the same inbox.',
  },
  {
    slug: 'erp',
    name: 'ERP System',
    category: 'Business Solutions',
    summary: 'Follow the stock and the money.',
    image: '/assets/erp.webp',
    caption: 'Illustrative business records',
    detail: 'A customized ERPNext system for pharmaceutical and surgical distributors. A distributor can record a purchase, track its effect on stock, and review sales and accounts for the right company in one interface.',
  },
  {
    slug: 'vision',
    name: 'Object Detection',
    category: 'AI Systems',
    summary: 'From camera feed to detection event.',
    image: '/assets/vision.webp',
    caption: 'Dashboard concept · simulated feeds',
    detail: 'A computer-vision project exploring local object recognition, alerts and captured evidence. The project processes webcam input locally. The multi-camera dashboard illustrates a possible monitoring interface.',
  },
] as const;

export const services = [
  { name: 'Web Development', description: 'Give visitors a clear path from their first question to a booking, purchase or inquiry.', deliverables: 'Responsive websites, content management and forms that connect to your team.' },
  { name: 'Mobile Apps', description: 'Let customers book a service or field teams record a job while they’re on the move.', deliverables: 'Mobile prototypes, app development and release preparation.' },
  { name: 'E-commerce', description: 'Help shoppers find the right product, pay for it and follow their order.', deliverables: 'Product catalogs, checkout integrations and order management.' },
  { name: 'Branding & Growth Marketing', description: 'Give your brand a recognizable voice and carry it from the first ad to the landing page.', deliverables: 'Visual identity, campaign creative and conversion tracking.' },
  { name: 'Custom Software', description: 'Bring the work scattered across spreadsheets and inboxes into one place.', deliverables: 'Internal tools, ERP integrations and dashboards built around your workflow.' },
  { name: 'UI/UX Design', description: 'Find where people get stuck and test a clearer way through before development begins.', deliverables: 'User flows, clickable prototypes and reusable interface components.' },
  { name: 'AI & Automation', description: 'Route incoming requests, extract information or flag an exception for someone to review.', deliverables: 'Workflow automation, AI integrations and human review steps.' },
  { name: 'Cloud & DevOps', description: 'Release updates with a repeatable process and see when a running service needs attention.', deliverables: 'Deployment pipelines, monitoring and backup workflows.' },
] as const;
