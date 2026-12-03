import { products, services } from './catalog';

export type PortfolioEntry = {
  id: string;
  title: string;
  service: string;
  image: string;
  lightImage?: string;
  alt: string;
  description: string;
  href: string;
  kind: string;
};

// Product captures are kept intact. Work studies below are original illustrative
// compositions and do not represent commissioned client projects.
export const portfolioEntries: PortfolioEntry[] = [
  {
    id: 'trivio',
    title: products[0].name,
    service: services[4].name,
    image: products[0].image,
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
    alt: 'Concept Morrow brand posters using a bold circular motif and matching typography',
    description: 'An original brand and campaign concept demonstrating how one visual motif can connect different formats.',
    href: '/portfolio#brand-work-study',
    kind: 'Work Study',
  },
  {
    id: 'commerce-work-study',
    title: 'Object Store',
    service: services[2].name,
    image: '/assets/portfolio/commerce-work-study.webp',
    alt: 'Concept product page and shopping bag for a home objects store',
    description: 'An original storefront concept pairing a focused product page with a legible route to checkout.',
    href: '/portfolio#commerce-work-study',
    kind: 'Work Study',
  },
  {
    id: 'sav-live',
    title: products[1].name,
    service: services[0].name,
    image: products[1].image,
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
    alt: 'Concept mobile appointment flow with date selection and booking confirmation',
    description: 'An original mobile app concept showing a short path from choosing a service to confirming an appointment.',
    href: '/portfolio#mobile-work-study',
    kind: 'Work Study',
  },
  {
    id: 'erp',
    title: products[2].name,
    service: services[4].name,
    image: products[2].image,
    alt: 'Original ERP dashboard capture for a demonstration distribution company',
    description: 'A customized ERPNext workflow connecting purchasing, stock, sales, and accounts for distributors.',
    href: `/products/${products[2].slug}`,
    kind: 'Product',
  },
  {
    id: 'web-work-study',
    title: 'Studio Website',
    service: services[0].name,
    image: '/assets/portfolio/web-work-study.webp',
    alt: 'Concept studio website with an editorial hero and clear booking action',
    description: 'An original website concept exploring how a service business could introduce its spaces and guide visitors toward a booking.',
    href: '/portfolio#web-work-study',
    kind: 'Work Study',
  },
  {
    id: 'vision',
    title: 'Object Detection',
    service: services[6].name,
    image: products[3].image,
    alt: 'Simulated multi-camera object detection monitoring concept',
    description: 'A simulated monitoring interface illustrating how locally detected objects and event frames could be reviewed. The working prototype processes a Windows webcam feed on device.',
    href: `/products/${products[3].slug}`,
    kind: 'Concept',
  },
  {
    id: 'ux-work-study',
    title: 'Appointment Journey',
    service: services[5].name,
    image: '/assets/portfolio/ux-work-study.webp',
    alt: 'Concept appointment journey map from discovery to a return visit',
    description: 'An original interface design study mapping the steps, language, and prototype needed for a clearer booking flow.',
    href: '/portfolio#ux-work-study',
    kind: 'Work Study',
  },
  {
    id: 'cloud-work-study',
    title: 'Release Pipeline',
    service: services[7].name,
    image: '/assets/portfolio/cloud-work-study.webp',
    alt: 'Concept deployment pipeline with build, test, deploy, and service health stages',
    description: 'An original operations concept visualizing repeatable releases and the health signals a team might monitor.',
    href: '/portfolio#cloud-work-study',
    kind: 'Work Study',
  },
];
