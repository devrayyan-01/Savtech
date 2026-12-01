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
  { name: 'Web Development', description: 'Fast, accessible websites and web applications built around the tasks your visitors come to finish.' },
  { name: 'Mobile Apps', description: 'Mobile experiences for the people who need your product away from their desks.' },
  { name: 'E-commerce', description: 'Storefronts, checkout flows and order workflows designed around the way you sell.' },
  { name: 'Branding & Growth Marketing', description: 'A clear identity, consistent launch materials and campaigns tied to a business goal.' },
  { name: 'Custom Software', description: 'Internal tools and business systems that fit the way your team works.' },
  { name: 'UI/UX Design', description: 'Interface design, user flows and prototypes that let you test an idea before building it.' },
  { name: 'AI & Automation', description: 'Assistants and workflows that reduce repetitive work and keep people in control.' },
  { name: 'Cloud & DevOps', description: 'Deployment, infrastructure and delivery workflows for operating the systems we build.' },
] as const;
