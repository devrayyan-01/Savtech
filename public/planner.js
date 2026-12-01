(() => {
  const SERVICES = [
    'Web Development', 'Mobile Apps', 'E-commerce', 'Branding & Growth Marketing',
    'Custom Software', 'UI/UX Design', 'AI & Automation', 'Cloud & DevOps',
  ];
  const PROJECTS = {
    trivio: { title: 'Trivio', services: ['Custom Software'],
      signal: /\b(task boards?|project boards?|assign (work|tasks?)|task management|project management|review (submissions?|tasks?|work))\b/i,
      reason: 'Trivio organizes assigned work and reviews in a team workspace.' },
    'sav-live': { title: 'Sav Live', services: ['Custom Software', 'Web Development'],
      signal: /\b(live[ -]?chat|support (inbox|team|chat|conversations?)|customer (conversations?|support|chat|messages?)|visitor (chat|messages?)|lost conversations?|conversation history)\b/i,
      reason: 'Sav Live keeps visitor conversations and support replies in one inbox.' },
    erp: { title: 'ERP System', services: ['Custom Software'],
      signal: /\b(erp|inventory|stock|invoic(e|es|ing)|distributors?|accounting)\b/i,
      reason: 'The ERP system connects inventory, sales and accounts for distributors.' },
    vision: { title: 'Object Detection', services: ['AI & Automation'],
      signal: /\b(object detection|detect objects?|computer vision|camera (detection|monitoring|alerts?|feed)|webcam|video recognition)\b/i,
      reason: 'Object Detection explores local camera recognition and alerts.' },
    codex: { title: 'Codex Efficiency Layer', services: ['AI & Automation', 'Custom Software'],
      signal: /\b(developer tooling|coding tools?|code assistant|ai[ -]?assisted development|repository context|development workflow)\b/i,
      reason: 'Codex Efficiency Layer evaluates AI assisted development workflows.' },
  };
  const SIGNALS = [
    ['E-commerce', /\b(shop|store|ecommerce|e-commerce|sell|checkout|product catalog|cart)\b/i],
    ['Mobile Apps', /\b(mobile|android|ios|iphone|app|tablet)\b/i],
    ['AI & Automation', /\b(ai|artificial intelligence|automate|automation|chatbot|machine learning)\b/i],
    ['Cloud & DevOps', /\b(cloud|devops|deploy|hosting|infrastructure|server|scale|aws|azure)\b/i],
    ['Branding & Growth Marketing', /\b(brand|logo|identity|marketing|seo|campaign|advertis|growth|social media)\b/i],
    ['UI/UX Design', /\b(design|ui|ux|prototype|wireframe|interface|user experience)\b/i],
    ['Custom Software', /\b(software|dashboard|crm|erp|portal|platform|internal tool|system|saas)\b/i],
    ['Web Development', /\b(web|website|site|landing page|online|blog)\b/i],
  ];

  function recommend(idea, answer = '') {
    const text = `${idea} ${answer}`;
    const scores = new Map(SERVICES.map(service => [service, 0]));
    for (const [service, signal] of SIGNALS) {
      if (signal.test(text)) scores.set(service, scores.get(service) + (service === 'Web Development' ? 3 : 4));
    }
    const project = Object.keys(PROJECTS).find(slug => PROJECTS[slug].signal.test(text)) || null;
    if (project) for (const service of PROJECTS[project].services) scores.set(service, scores.get(service) + 5);
    const services = [...SERVICES].filter(service => scores.get(service) > 0)
      .sort((a, b) => scores.get(b) - scores.get(a) || SERVICES.indexOf(a) - SERVICES.indexOf(b));
    const question = /\b(shop|store|sell|product|ecommerce|e-commerce)\b/i.test(idea)
      ? 'What will you sell, and how should customers place orders?'
      : /\b(mobile|app|android|ios)\b/i.test(idea)
        ? 'Who will use the app, and what is the one thing they need to do first?'
        : /\b(ai|automate|automation|chatbot|agent)\b/i.test(idea)
          ? 'Which task takes the most time today, and what would a useful result look like?'
          : /\b(brand|marketing|seo|growth)\b/i.test(idea)
            ? 'Who do you want to reach, and what action should they take?'
            : 'Who is this for, and what should they be able to do first?';
    return { services: services.slice(0, 3), project, question,
      summary: `${idea.trim()}${answer.trim() ? `\n\nKey detail: ${answer.trim()}` : ''}` };
  }

  if (typeof window !== 'undefined') window.SavtechPlanner = { recommend };
  if (typeof document === 'undefined') return;
  const dialog = document.createElement('dialog');
  dialog.className = 'sv-planner';
  dialog.setAttribute('aria-labelledby', 'sv-planner-title');
  dialog.innerHTML = `
    <div class="sv-planner__shell">
      <header class="sv-planner__header"><span class="sv-planner__eyebrow">SAVTECH / PROJECT PLANNER</span><button type="button" class="sv-planner__close" aria-label="Close planner">×</button></header>
      <div class="sv-planner__body">
        <p class="sv-planner__step" aria-live="polite"></p>
        <h2 id="sv-planner-title"></h2>
        <p class="sv-planner__intro"></p>
        <form class="sv-planner__form" novalidate></form>
      </div>
    </div>`;
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);
  const form = $('.sv-planner__form');
  const title = $('#sv-planner-title');
  const intro = $('.sv-planner__intro');
  const step = $('.sv-planner__step');
  let state = { idea: '', answer: '', services: [], project: null, summary: '', mode: 'plan' };
  let requestId = 0;

  function node(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  }
  function field(labelText, name, type, value = '', required = false) {
    const label = node('label', 'sv-planner__field');
    label.append(node('span', '', labelText));
    const input = type === 'textarea' ? node('textarea') : node('input');
    if (type !== 'textarea') input.type = type;
    input.name = name;
    input.value = value;
    input.required = required;
    input.maxLength = name === 'idea' ? 2000 : name === 'answer' ? 1000 : name === 'name' ? 120 : name === 'email' ? 254 : name === 'brief' ? 4000 : -1;
    if (type === 'textarea') input.rows = 4;
    label.append(input);
    return label;
  }
  function button(label, type = 'button', className = '') {
    const control = node('button', `sv-planner__button ${className}`, label);
    control.type = type;
    return control;
  }
  function setHeading(number, heading, description) {
    requestId++;
    step.textContent = number;
    title.textContent = heading;
    intro.textContent = description;
    form.replaceChildren();
  }
  function open(mode, idea = '') {
    requestId++;
    state = { idea: idea.slice(0, 2000), answer: '', services: [], project: null, summary: '', mode };
    if (!dialog.open) dialog.showModal();
    if (mode === 'contact') renderContact();
    else if (state.idea.trim()) renderQuestion();
    else renderIdea();
  }
  function renderIdea() {
    setHeading('01 / 03', 'Tell us what you have in mind.', 'A sentence or two is enough to get started.');
    form.append(field('Your idea', 'idea', 'textarea', state.idea, true), button('Continue →', 'submit', 'sv-planner__button--primary'));
    form.elements.idea.focus();
    form.onsubmit = event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      state.idea = form.elements.idea.value.trim();
      renderQuestion();
    };
  }
  function renderQuestion() {
    const suggestion = recommend(state.idea);
    setHeading('02 / 03', 'One detail makes this sharper.', suggestion.question);
    form.append(field('Your answer', 'answer', 'textarea', state.answer));
    const actions = node('div', 'sv-planner__actions');
    const back = button('← Back');
    back.onclick = renderIdea;
    actions.append(back, button('See your plan →', 'submit', 'sv-planner__button--primary'));
    form.append(actions);
    form.elements.answer.focus();
    form.onsubmit = event => {
      event.preventDefault();
      state.answer = form.elements.answer.value.trim();
      Object.assign(state, recommend(state.idea, state.answer));
      renderPlan();
      enhance();
    };
    enhanceQuestion();
  }
  async function enhanceQuestion() {
    const id = ++requestId;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      let response;
      try {
        response = await fetch('/api/plan', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idea: state.idea, answer: '' }), signal: controller.signal });
      } finally { clearTimeout(timeout); }
      if (!response.ok) return;
      const result = await response.json();
      if (id === requestId && form.elements.answer && typeof result.question === 'string' && result.question.trim()) {
        intro.textContent = result.question.trim().slice(0, 240);
      }
    } catch { /* The local question remains available. */ }
  }
  async function enhance() {
    const id = ++requestId;
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      let response;
      try {
        response = await fetch('/api/plan', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idea: state.idea, answer: state.answer }), signal: controller.signal });
      } finally { clearTimeout(timeout); }
      if (!response.ok) return;
      const result = await response.json();
      if (id !== requestId || state.mode !== 'plan' || !$('.sv-planner__plan')) return;
      const services = Array.isArray(result.services) ? result.services.filter(service => SERVICES.includes(service)).slice(0, 3) : [];
      if (services.length) state.services = services;
      if (typeof result.project === 'string' && PROJECTS[result.project]) state.project = result.project;
      if (typeof result.summary === 'string' && result.summary.trim()) {
        state.summary = `${result.summary.trim()}\n\nOriginal idea: ${state.idea}${state.answer ? `\n\nKey detail: ${state.answer}` : ''}`.slice(0, 3500);
      }
      renderPlan();
    } catch { /* Local guidance remains usable when enhancement is unavailable. */ }
  }
  function renderPlan() {
    setHeading('03 / 03', 'A starting point for your project.', 'Edit this draft, save it, or send it to our team.');
    const plan = node('div', 'sv-planner__plan');
    const serviceHeading = node('h3', '', state.services.length ? 'Recommended services' : 'Explore services');
    const serviceList = node('div', 'sv-planner__services');
    for (const service of SERVICES) {
      const label = node('label', 'sv-planner__service');
      const input = node('input');
      input.type = 'checkbox'; input.name = 'service'; input.value = service;
      input.checked = state.services.includes(service);
      input.onchange = () => { state.services = [...form.querySelectorAll('input[name=service]:checked')].map(item => item.value); requestId++; };
      label.append(input, node('span', '', service));
      serviceList.append(label);
    }
    if (!state.services.length) plan.append(node('p', 'sv-planner__match', 'We’ll discuss which services fit your brief.'));
    plan.append(serviceHeading, serviceList);
    if (state.project && PROJECTS[state.project]) {
      const match = node('p', 'sv-planner__match');
      match.append('Related work: ');
      const link = node('a', '', PROJECTS[state.project].title);
      link.href = `#${state.project}`;
      link.onclick = () => dialog.close();
      match.append(link, ` — ${PROJECTS[state.project].reason}`);
      plan.append(match);
    }
    plan.append(field('Project brief — edit freely', 'brief', 'textarea', state.summary, true));
    plan.querySelector('textarea').maxLength = 3500;
    plan.querySelector('textarea').addEventListener('input', () => { requestId++; });
    const actions = node('div', 'sv-planner__actions');
    const back = button('← Back');
    back.onclick = () => { state.summary = form.elements.brief.value; renderQuestion(); };
    const download = button('Download draft');
    download.onclick = () => {
      const content = draft();
      const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
      const link = node('a'); link.href = url; link.download = 'savtech-project-brief.txt'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    const send = button('Send to Savtech →', 'button', 'sv-planner__button--primary');
    send.onclick = () => { state.summary = form.elements.brief.value.trim(); if (form.elements.brief.reportValidity()) renderContact(); };
    actions.append(back, download, send);
    plan.append(actions);
    form.append(plan);
    form.onsubmit = event => event.preventDefault();
  }
  function draft() {
    const brief = form.elements.brief?.value?.trim() || state.summary;
    const selected = [...form.querySelectorAll('input[name=service]:checked')].map(item => item.value);
    state.services = selected.length ? selected : state.services;
    state.summary = brief;
    return `Savtech project brief\n\n${brief}\n\nRecommended services: ${state.services.join(', ') || 'To discuss'}\n${state.project ? `Related work: ${PROJECTS[state.project].title} — ${PROJECTS[state.project].reason}` : ''}\n`;
  }
  function renderContact() {
    setHeading(state.mode === 'contact' ? 'GET IN TOUCH' : 'SEND YOUR PLAN', 'Let’s talk about your project.', 'We’ll use these details to respond to your inquiry.');
    form.append(field('Your name', 'name', 'text', '', true), field('Email address', 'email', 'email', '', true));
    if (state.mode === 'contact') form.append(field('What can we help with?', 'brief', 'textarea', state.idea, true));
    else {
      const preview = node('p', 'sv-planner__contact-summary', state.summary);
      form.append(preview);
    }
    const status = node('p', 'sv-planner__status');
    status.setAttribute('role', 'status');
    const actions = node('div', 'sv-planner__actions');
    if (state.mode === 'plan') {
      const back = button('← Edit plan'); back.onclick = renderPlan; actions.append(back);
    }
    actions.append(button('Send inquiry →', 'submit', 'sv-planner__button--primary'));
    form.append(actions, status);
    form.elements.name.focus();
    form.onsubmit = async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const submit = form.querySelector('button[type=submit]');
      const brief = state.mode === 'contact' ? form.elements.brief.value.trim() : draft();
      if (!brief) { status.textContent = 'Please add a short project brief.'; return; }
      submit.disabled = true;
      status.textContent = 'Sending your inquiry…';
      const id = ++requestId;
      try {
        const response = await fetch('/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), brief }) });
        if (id !== requestId || !dialog.open || !form.contains(status)) return;
        if (!response.ok) throw new Error('Send failed');
        status.textContent = 'Your inquiry was sent. We’ll be in touch soon.';
        form.querySelectorAll('input, textarea, button').forEach(element => { element.disabled = true; });
      } catch {
        if (id !== requestId || !dialog.open || !form.contains(status)) return;
        status.textContent = 'We couldn’t send this right now. Please try again.';
        submit.disabled = false;
      }
    };
  }

  $('.sv-planner__close').onclick = () => dialog.close();
  dialog.addEventListener('close', () => { requestId++; });
  document.addEventListener('submit', event => {
    const source = event.target;
    if (source.matches?.('#project-form')) {
      event.preventDefault();
      open('plan', source.elements.idea?.value?.trim() || '');
    }
  });
  document.addEventListener('click', event => {
    const plan = event.target.closest?.('[data-plan]');
    const contact = event.target.closest?.('[data-contact]');
    if (!plan && !contact) return;
    event.preventDefault();
    open(plan ? 'plan' : 'contact', plan?.dataset.plan || '');
  });
  window.SavtechPlanner = { open, recommend };
})();
