import { SERVICES } from './planner-services.js';
export { SERVICES } from './planner-services.js';

export const PROJECTS = {
  trivio: { title: 'Trivio', services: ['Custom Software'], signal: /\b(task boards?|project boards?|assign (work|tasks?)|task management|project management|review (submissions?|tasks?|work))\b/i, reason: 'Trivio organizes assigned work and reviews in a team workspace.' },
  'sav-live': { title: 'Sav Live', services: ['Custom Software', 'Web Development'], signal: /\b(live[ -]?chat|support (inbox|team|chat|conversations?)|customer (conversations?|support|chat|messages?)|visitor (chat|messages?)|lost conversations?|conversation history)\b/i, reason: 'Sav Live keeps visitor conversations and support replies in one inbox.' },
  erp: { title: 'Sav Tech ERP', services: ['Custom Software'], signal: /\b(erp|inventory|stock|invoic(e|es|ing)|distributors?|accounting)\b/i, reason: 'The ERP system connects inventory, sales and accounts for distributors.' },
  vision: { title: 'Object Detection System', services: ['AI & Automation'], signal: /\b(object detection|detect objects?|computer vision|camera (detection|monitoring|alerts?|feed)|webcam|video recognition)\b/i, reason: 'Object Detection System explores local camera recognition and alerts.' },
} as const;

const SIGNALS: [string, RegExp, number?][] = [
  ['E-book Design', /\b(e[ -]?books?|epub|manuscript|book (cover|layout|design))\b/i, 5],
  ['Animation & Motion Graphics', /\b(animat(e|ed|ion|ions)|motion graphics?|storyboards?|explainer videos?)\b/i, 5],
  ['E-commerce', /\b(shop|store|ecommerce|e-commerce|sell|checkout|product catalog|cart)\b/i],
  ['Mobile Apps', /\b(mobile|android|ios|iphone|app|tablet)\b/i],
  ['AI & Automation', /\b(ai|artificial intelligence|automate|automation|chatbot|machine learning)\b/i],
  ['Cloud & DevOps', /\b(cloud|devops|deploy|hosting|infrastructure|server|scale|aws|azure)\b/i],
  ['Branding & Growth Marketing', /\b(brand|logo|identity|marketing|seo|campaign|advertis|growth|social media)\b/i],
  ['UI/UX Design', /\b(design|ui|ux|prototype|wireframe|interface|user experience)\b/i],
  ['Custom Software', /\b(software|dashboard|crm|erp|portal|platform|internal tool|system|saas)\b/i],
  ['Web Development', /\b(web|website|site|landing page|online|blog)\b/i, 3],
];

export type ProjectSlug = keyof typeof PROJECTS;

export function recommend(idea: string, answer = '') {
  const text = `${idea} ${answer}`;
  const scores = new Map<string, number>(SERVICES.map(service => [service, 0]));
  for (const [service, signal, weight = 4] of SIGNALS) {
    if (signal.test(text)) scores.set(service, weight);
  }
  const project = (Object.keys(PROJECTS) as ProjectSlug[]).find(slug => PROJECTS[slug].signal.test(text)) || null;
  if (project) for (const service of PROJECTS[project].services) scores.set(service, (scores.get(service) || 0) + 5);
  const services = SERVICES.filter(service => (scores.get(service) || 0) > 0)
    .sort((a, b) => (scores.get(b) || 0) - (scores.get(a) || 0) || SERVICES.indexOf(a) - SERVICES.indexOf(b));
  const question = /\b(shop|store|sell|product|ecommerce|e-commerce)\b/i.test(idea)
    ? 'What will you sell, and how should customers place orders?'
    : /\b(mobile|app|android|ios)\b/i.test(idea)
      ? 'Who will use the app, and what is the one thing they need to do first?'
      : /\b(ai|automate|automation|chatbot|agent)\b/i.test(idea)
        ? 'Which task takes the most time today, and what would a useful result look like?'
        : /\b(brand|marketing|seo|growth)\b/i.test(idea)
          ? 'Who do you want to reach, and what action should they take?'
          : 'Who is this for, and what should they be able to do first?';
  return { services: services.slice(0, 3) as string[], project, question,
    summary: `${idea.trim()}${answer.trim() ? `\n\nKey detail: ${answer.trim()}` : ''}` };
}
