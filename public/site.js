const filterButtons = [...document.querySelectorAll('[data-filter]')];
const entries = [...document.querySelectorAll('.entry')];

function selectCategory(category) {
  for (const button of filterButtons) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  for (const entry of entries) entry.hidden = category !== 'All' && !entry.dataset.category.split(' · ').includes(category);
}

function showProject(hash) {
  const target = entries.find(entry => '#' + entry.id === hash);
  if (!target) return;
  if (target.hidden) selectCategory('All');
  target.open = true;
  requestAnimationFrame(() => target.scrollIntoView({block: 'start'}));
}

for (const button of filterButtons) button.addEventListener('click', () => selectCategory(button.dataset.filter));
window.addEventListener('hashchange', () => showProject(location.hash));
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) showProject(link.hash);
});
showProject(location.hash);

if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const image = document.querySelector('.feature figure img');
  const observer = new IntersectionObserver(records => {
    if (records.some(record => record.isIntersecting)) {
      gsap.from(image, {duration: .8, y: 14, ease: 'power2.out', clearProps:'transform'});
      observer.disconnect();
    }
  });
  observer.observe(image);
}
