import { products, services } from './catalog';

export type PortfolioEntry = {
  id: string;
  title: string;
  service: string;
  image: string;
  imageWidth: number;
  lightImage?: string;
  alt: string;
  description: string;
  href: string;
  kind: string;
  detail?: {
    lead: string;
    facts: { label: string; value: string }[];
    steps: [string, string][];
  };
};

// Service artwork shows design deliverables; it does not imply client commissions.
export function portfolioImageSources(entry: PortfolioEntry) {
  const file = entry.image.split('/').pop();
  return `/assets/walls/${file} 480w, /assets/gallery/${file} 1120w, ${entry.image} ${entry.imageWidth}w`;
}

export const portfolioEntries: PortfolioEntry[] = [
  {
    id: 'trivio',
    title: products[0].name,
    service: services[4].name,
    image: products[0].image,
    imageWidth: products[0].imageWidth,
    lightImage: products[0].lightImage,
    alt: 'Original Trivio project dashboard capture',
    description: 'A self-hosted team workspace for planning tasks, submitting work, and reviewing each version.',
    href: `/products/${products[0].slug}`,
    kind: 'Product',
  },
  {
    id: 'brand-work-study',
    title: 'Morrow Identity',
    service: services[3].name,
    image: '/assets/portfolio/brand-work-study.webp',
    imageWidth: 1536,
    alt: 'Morrow specialty coffee identity applied to a coffee bag and printed pieces',
    description: 'Identity design for an independent specialty coffee label, carried across coffee packaging and print.',
    href: '/portfolio/morrow-identity',
    kind: 'Brand identity',
    detail: {
      lead: 'A complete visual identity for an independent specialty coffee label, presented through the packaging and printed pieces customers encounter.',
      facts: [{ label: 'Coffee origins', value: 'Santa Rosa, Guatemala · Sidama, Ethiopia' }, { label: 'Pack size', value: '250 g' }, { label: 'Applications', value: 'Roast bags, origin cards and print' }],
      steps: [['Build the identity', 'The Morrow name, typography, and graphic language form one recognizable system across the coffee bag and printed applications.'], ['Carry it across the packaging', 'The packaging gives the identity a physical home; the print pieces carry the same visual cues into the wider brand experience.']],
    },
  },
  {
    id: 'commerce-work-study',
    title: 'Object Store',
    service: services[2].name,
    image: '/assets/portfolio/commerce-work-study.webp',
    imageWidth: 1536,
    alt: 'Object Store product page featuring an oak and woven chair priced at $345',
    description: 'A furniture storefront design centered on an oak and woven chair, with product details and a clear path to purchase.',
    href: '/portfolio/object-store',
    kind: 'Storefront design',
    detail: {
      lead: 'A product-focused shopping experience that gives a considered furniture piece the space and information it needs.',
      facts: [{ label: 'Featured piece', value: 'Arc Lounge Chair' }, { label: 'Price', value: '$345' }, { label: 'Dimensions', value: '54 × 51 × 76 cm' }, { label: 'Finishes', value: 'Natural, smoked and ebonized oak' }],
      steps: [['Compare the materials', 'The product page keeps the chair, its materials, and its $345 price in a clear reading order.'], ['Choose a finish and quantity', 'Purchase controls sit close to the key product details so the next step stays visible.']],
    },
  },
  {
    id: 'sav-live',
    title: products[1].name,
    service: services[0].name,
    image: products[1].image,
    imageWidth: products[1].imageWidth,
    lightImage: products[1].lightImage,
    alt: 'Original Sav Live agent inbox capture',
    description: 'A website chat widget and shared agent inbox that keep a visitor conversation together.',
    href: `/products/${products[1].slug}`,
    kind: 'Product',
  },
  {
    id: 'mobile-work-study',
    title: 'Mobile Booking',
    service: services[1].name,
    image: '/assets/portfolio/mobile-work-study.webp',
    imageWidth: 1536,
    alt: 'Forme Pilates mobile booking screens for a 50-minute Reformer Foundations class',
    description: 'Mobile booking screens for Forme Pilates, taking a 50-minute Reformer Foundations class from selection to confirmation.',
    href: '/portfolio/mobile-booking',
    kind: 'Mobile app design',
    detail: {
      lead: 'A focused mobile class booking experience for Forme Pilates, from finding the right session to confirming a place.',
      facts: [{ label: 'Class', value: 'Reformer Foundations · Lena Cole' }, { label: 'Session', value: '12 March · 09:30–10:20' }, { label: 'Location', value: 'Studio 02' }, { label: 'Booking', value: '1 class credit' }],
      steps: [['Choose a class', 'The class view makes the session name and 50-minute duration easy to scan before booking.'], ['Confirm the booking', 'The flow carries the selected class through to a clear confirmation screen.']],
    },
  },
  {
    id: 'erp',
    title: products[2].name,
    service: services[4].name,
    image: products[2].image,
    imageWidth: products[2].imageWidth,
    alt: 'Sav Tech ERP dashboard with the gold Savtech wolf logo in the sidebar and charts for income, expenses and net profit',
    description: 'A customized ERPNext workflow connecting purchasing, stock, sales, and accounts for distributors.',
    href: `/products/${products[2].slug}`,
    kind: 'Product',
  },
  {
    id: 'web-work-study',
    title: 'Studio Website',
    service: services[0].name,
    image: '/assets/portfolio/web-work-study.webp',
    imageWidth: 1536,
    alt: 'Fieldwork architecture website featuring the Courtyard House project',
    description: 'An architecture studio website design for Fieldwork, with an editorial presentation of its Courtyard House project.',
    href: '/portfolio/studio-website',
    kind: 'Website design',
    detail: {
      lead: 'An editorial website for Fieldwork, giving its architecture a quiet, spacious place to lead the story.',
      facts: [{ label: 'Practice', value: 'Fieldwork' }, { label: 'Residence', value: 'Courtyard House · Melbourne' }, { label: 'Floor area', value: '268 m²' }, { label: 'Project year', value: '2025' }],
      steps: [['Introduce the practice', 'The site introduces the architecture practice through its work and visual language.'], ['Explore Courtyard House', 'Courtyard House anchors the project presentation with room for imagery and concise project information.']],
    },
  },
  {
    id: 'vision',
    title: products[3].name,
    service: services[6].name,
    image: products[3].image,
    imageWidth: products[3].imageWidth,
    alt: 'Object Detection System monitoring overview with four camera views, annotated objects and a detection event log',
    description: 'A local computer vision product in development. Its frame renderer places object labels and confidence values directly on an image.',
    href: `/products/${products[3].slug}`,
    kind: 'Product',
  },
  {
    id: 'ux-work-study',
    title: 'Appointment Journey',
    service: services[5].name,
    image: '/assets/portfolio/ux-work-study.webp',
    imageWidth: 1536,
    alt: 'Sora Dental appointment screens for checkup, provider, time, and confirmation',
    description: 'A dental appointment flow for Sora Dental, from choosing a checkup and provider to selecting a time and confirming.',
    href: '/portfolio/appointment-journey',
    kind: 'Booking flow design',
    detail: {
      lead: 'A step-by-step appointment journey for Sora Dental that keeps each booking decision legible.',
      facts: [{ label: 'Visit', value: 'Routine checkup · 45 minutes' }, { label: 'Dentist', value: 'Dr Nina Patel' }, { label: 'Clinic', value: 'Brookside' }, { label: 'Available times', value: '11 March · 10:15, 11:30, 14:15' }],
      steps: [['Choose a provider and time', 'The journey begins with a checkup and lets the visitor choose a provider and an available time.'], ['Review the appointment', 'A confirmation view restates the appointment details before the visitor leaves the flow.']],
    },
  },
  {
    id: 'cloud-work-study',
    title: 'Release Pipeline',
    service: services[7].name,
    image: '/assets/portfolio/cloud-work-study.webp',
    imageWidth: 1536,
    alt: 'Relay deployment pipeline showing services, environments, and release status',
    description: 'A deployment pipeline design for Relay, bringing service names, environments, release stages, and status into one view.',
    href: '/portfolio/release-pipeline',
    kind: 'Pipeline design',
    detail: {
      lead: 'A release dashboard for Relay that places deployments and service health in a single readable view.',
      facts: [{ label: 'Release', value: '#4273 · billing-api' }, { label: 'Environment', value: 'Production · us-east-1' }, { label: 'Branch', value: 'main' }, { label: 'Elapsed time', value: '2 minutes 18 seconds' }],
      steps: [['Identify the release', 'Service names and target environments give each deployment its context.'], ['Follow its progress', 'Release stages and status indicators make progress and attention points easy to locate.']],
    },
  },
  {
    id: products[4].slug,
    title: products[4].name,
    service: services[4].name,
    image: products[4].image,
    imageWidth: products[4].imageWidth,
    alt: 'Candidate sourcing dashboard with a ranked shortlist and a recruiter review brief',
    description: 'Turn a role brief into a shortlist of public profiles, with match reasons and outreach drafts for recruiter review.',
    href: `/products/${products[4].slug}`,
    kind: 'Product',
  },
  {
    id: products[5].slug,
    title: products[5].name,
    service: services[3].name,
    image: products[5].image,
    imageWidth: products[5].imageWidth,
    alt: 'Backlink campaign dashboard showing publisher research, approval stages and verified placements',
    description: 'Research publications, review editorial fit and track each backlink from outreach to verification.',
    href: `/products/${products[5].slug}`,
    kind: 'Product',
  },
];
