'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { PROJECTS, SERVICES, recommend, type ProjectSlug } from './planner-recommend';
import HoverIcon from './HoverIcon';
import { formatProjectBrief } from './product-inquiry';

type Step = 'idea' | 'question' | 'plan' | 'contact';
type Mode = 'plan' | 'contact';

export default function Planner() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<AbortController | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [step, setStep] = useState<Step>('idea');
  const [mode, setMode] = useState<Mode>('plan');
  const [idea, setIdea] = useState('');
  const [answer, setAnswer] = useState('');
  const [brief, setBrief] = useState('');
  const [services, setServices] = useState<string[]>([]);
  const [project, setProject] = useState<ProjectSlug | null>(null);
  const [reference, setReference] = useState('');
  const [preferredService, setPreferredService] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const alignToTrigger = useCallback(() => {
    const box = opener.current?.getBoundingClientRect();
    if (!box || !dialog.current) return;
    dialog.current.style.setProperty('--from-x', (box.left + box.width / 2 - innerWidth / 2) + 'px');
    dialog.current.style.setProperty('--from-y', (box.top + box.height / 2 - innerHeight / 2) + 'px');
  }, []);

  const close = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
    alignToTrigger();
    dialog.current?.close();
  }, [alignToTrigger]);

  const open = useCallback((nextMode: Mode, initial: string, trigger: HTMLElement) => {
    opener.current = trigger;
    alignToTrigger();
    pending.current?.abort();
    pending.current = null;
    setMode(nextMode);
    setIdea(initial.slice(0, 2000));
    setAnswer('');
    setBrief(initial.slice(0, 4000));
    setServices([]);
    setProject(null);
    setReference(nextMode === 'plan' ? (trigger.dataset.planReference || '').slice(0, 120) : '');
    setPreferredService(nextMode === 'plan' && SERVICES.some(service => service === trigger.dataset.planService) ? trigger.dataset.planService || '' : '');
    setName('');
    setEmail('');
    setStatus('');
    setSending(false);
    setSent(false);
    setStep(nextMode === 'contact' ? 'contact' : initial.trim() ? 'question' : 'idea');
    if (!dialog.current?.open) dialog.current?.showModal();
  }, [alignToTrigger]);

  useEffect(() => {
    const onSubmit = (event: Event) => {
      const source = event.target;
      if (!(source instanceof HTMLFormElement) || source.id !== 'project-form') return;
      event.preventDefault();
      const input = source.elements.namedItem('idea');
      const submitter = (event as SubmitEvent).submitter;
      open('plan', input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement ? input.value.trim() : '',
        submitter instanceof HTMLElement ? submitter : source);
    };
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest<HTMLElement>('[data-plan], [data-contact]');
      if (!trigger || dialog.current?.contains(trigger)) return;
      event.preventDefault();
      open(trigger.hasAttribute('data-plan') ? 'plan' : 'contact', trigger.dataset.plan || '', trigger);
    };
    document.addEventListener('submit', onSubmit);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('submit', onSubmit);
      document.removeEventListener('click', onClick);
      pending.current?.abort();
    };
  }, [open]);

  function showPlan() {
    const result = recommend(idea, answer);
    setServices(preferredService ? [preferredService, ...result.services.filter(service => service !== preferredService)].slice(0, 3) : result.services);
    setProject(result.project);
    setBrief(result.summary);
    setStep('plan');
  }

  function draft() {
    return formatProjectBrief({ brief, reference, services, relatedWork: project ? `${PROJECTS[project].title} — ${PROJECTS[project].reason}` : undefined });
  }

  function download() {
    const url = URL.createObjectURL(new Blob([draft()], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'savtech-project-brief.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || sent) return;
    const controller = new AbortController();
    pending.current?.abort();
    pending.current = controller;
    setSending(true);
    setStatus('Sending your inquiry…');
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST', headers: { 'content-type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ name: name.trim(), email: email.trim(), brief: mode === 'contact' ? brief.trim() : draft(), ...(mode === 'plan' ? { reference: reference.trim(), services } : {}) }),
      });
      if (!response.ok) throw new Error('Send failed');
      if (!controller.signal.aborted) {
        setSent(true);
        setStatus('Your inquiry was sent. We’ll be in touch soon.');
      }
    } catch {
      if (!controller.signal.aborted) setStatus('We couldn’t send this right now. Please try again.');
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setSending(false);
      }
    }
  }

  const heading = step === 'idea' ? 'Tell us what you have in mind.'
    : step === 'question' ? 'One detail makes this sharper.'
      : step === 'plan' ? 'A starting point for your project.' : 'Let’s talk about your project.';
  const intro = step === 'idea' ? 'A sentence or two is enough to get started.'
    : step === 'question' ? recommend(idea).question
      : step === 'plan' ? 'Edit this draft, save it, or send it to our team.'
        : 'We’ll use these details to respond to your inquiry.';

  return <dialog ref={dialog} className="sv-planner" aria-labelledby="sv-planner-title" onCancel={alignToTrigger} onClose={() => { if (!dialog.current?.open) { pending.current?.abort(); pending.current = null; } }}>
    <div className="sv-planner__shell">
      <header className="sv-planner__header"><span className="sv-planner__eyebrow">{mode === 'contact' ? 'Contact Savtech' : 'Project planner'}</span><button type="button" className="sv-planner__close" aria-label="Close planner" onClick={close}><HoverIcon name="close" /></button></header>
      <div className="sv-planner__body">
        <p className="sv-planner__step" aria-live="polite">{step === 'contact' ? mode === 'contact' ? 'Get in touch' : 'Send your plan' : step === 'idea' ? 'Step 1 of 3 · Your idea' : step === 'question' ? 'Step 2 of 3 · Project details' : 'Step 3 of 3 · Review your brief'}</p>
        <h2 id="sv-planner-title">{heading}</h2><p className="sv-planner__intro">{intro}</p>
        {step === 'idea' && <form className="sv-planner__form" onSubmit={event => { event.preventDefault(); if (idea.trim()) setStep('question'); }}>
          {preferredService && <label className="sv-planner__field"><span>Inspired by (edit freely)</span><input name="reference" type="text" maxLength={120} value={reference} onChange={event => setReference(event.target.value)} /></label>}
          {preferredService && <label className="sv-planner__field"><span>Service</span>
            <select name="service" value={preferredService} onChange={event => setPreferredService(event.target.value)}>
              {SERVICES.map(service => <option key={service}>{service}</option>)}
            </select>
          </label>}
          <label className="sv-planner__field"><span>Your idea</span><textarea name="idea" placeholder="What would you like to build or improve?" rows={3} maxLength={2000} required value={idea} onChange={event => setIdea(event.target.value)} autoFocus /></label>
          <button className="sv-planner__button sv-planner__button--primary" type="submit">Add project details</button>
        </form>}
        {step === 'question' && <form className="sv-planner__form" onSubmit={event => { event.preventDefault(); showPlan(); }}>
          <label className="sv-planner__field"><span>Your answer (optional)</span><textarea name="answer" placeholder="Add a little context" rows={3} maxLength={1000} value={answer} onChange={event => setAnswer(event.target.value)} autoFocus /></label>
          <div className="sv-planner__actions"><button className="sv-planner__button" type="button" onClick={() => setStep('idea')}>Back</button><button className="sv-planner__button sv-planner__button--primary" type="submit">See your plan</button></div>
        </form>}
        {step === 'plan' && <div className="sv-planner__plan">
          {(reference || preferredService) && <label className="sv-planner__field"><span>Inspired by (edit freely)</span><input name="reference" type="text" maxLength={120} value={reference} onChange={event => setReference(event.target.value)} /></label>}
          {!services.length && <p className="sv-planner__match">We’ll discuss which services fit your brief.</p>}
          <h3>{services.length ? 'Recommended services' : 'Explore services'}</h3>
          <div className="sv-planner__services">{SERVICES.map(service => <label className="sv-planner__service" key={service}><input type="checkbox" value={service} checked={services.includes(service)} onChange={event => setServices(current => event.target.checked ? [...current, service] : current.filter(item => item !== service))} /><span>{service}</span></label>)}</div>
          {project && <p className="sv-planner__match">Related work: <a href={`/products/${project}`} onClick={close}>{PROJECTS[project].title}</a> — {PROJECTS[project].reason}</p>}
          <label className="sv-planner__field"><span>Project brief — edit freely</span><textarea name="brief" rows={3} maxLength={3500} required value={brief} onChange={event => setBrief(event.target.value)} /></label>
          <div className="sv-planner__actions"><button className="sv-planner__button" type="button" onClick={() => setStep('question')}>Back</button><button className="sv-planner__button" type="button" onClick={download}>Download draft</button><button className="sv-planner__button sv-planner__button--primary" type="button" onClick={() => { if (brief.trim()) setStep('contact'); }}>Send to Savtech</button></div>
        </div>}
        {step === 'contact' && <form className="sv-planner__form sv-planner__contact-fields" onSubmit={send}>
          <label className="sv-planner__field"><span>Your name</span><input name="name" autoComplete="name" placeholder="First and last name" type="text" maxLength={120} required value={name} onChange={event => setName(event.target.value)} disabled={sent} autoFocus /></label>
          <label className="sv-planner__field"><span>Email address</span><input name="email" autoComplete="email" placeholder="you@company.com" type="email" maxLength={254} required value={email} onChange={event => setEmail(event.target.value)} disabled={sent} /></label>
          {mode === 'contact' ? <label className="sv-planner__field"><span>What can we help with?</span><textarea name="brief" placeholder="Tell us what you have in mind" rows={3} maxLength={4000} required value={brief} onChange={event => setBrief(event.target.value)} disabled={sent} /></label> : <p className="sv-planner__contact-summary">{brief}{reference && <> <br />Inspired by: {reference}</>}{services.length > 0 && <> <br />Selected services: {services.join(', ')}</>}</p>}
          <div className="sv-planner__actions">{mode === 'plan' && <button className="sv-planner__button" type="button" onClick={() => setStep('plan')} disabled={sending || sent}>Edit plan</button>}<button className="sv-planner__button sv-planner__button--primary" type="submit" disabled={sending || sent}>Send inquiry</button></div>
          <p className="sv-planner__status" data-success={sent} role="status">{status}</p>
        </form>}
      </div>
    </div>
  </dialog>;
}
