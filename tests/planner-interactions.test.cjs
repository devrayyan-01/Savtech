const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function planner(fetch) {
  class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.disabled = false; this.value = ''; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    setAttribute() {}
    addEventListener(name, handler) { this[`on${name}`] = handler; }
    focus() {}
    reportValidity() { return true; }
    showModal() { this.open = true; }
    close() { this.open = false; this.onclose?.(); }
    all() { return this.children.flatMap(child => child instanceof Element ? [child, ...child.all()] : []); }
    get elements() { return Object.fromEntries(this.all().filter(child => child.name).map(child => [child.name, child])); }
    querySelector(selector) {
      if (this.tag === 'dialog') return this.parts[selector];
      if (selector === 'button[type=submit]') return this.all().find(child => child.tag === 'button' && child.type === 'submit');
      if (selector === 'textarea') return this.all().find(child => child.tag === 'textarea');
      return null;
    }
    querySelectorAll(selector) {
      if (selector === 'input, textarea, button') return this.all().filter(child => ['input', 'textarea', 'button'].includes(child.tag));
      return [];
    }
    contains(child) { return this.all().includes(child); }
  }
  const handlers = {};
  const dialog = new Element('dialog');
  const form = new Element('form');
  const title = new Element('h2');
  const intro = new Element('p');
  dialog.parts = {
    '.sv-planner__form': form,
    '#sv-planner-title': title,
    '.sv-planner__intro': intro,
    '.sv-planner__step': new Element('p'),
    '.sv-planner__close': new Element('button'),
  };
  const document = {
    body: { append() {} },
    createElement: tag => tag === 'dialog' ? dialog : new Element(tag),
    addEventListener: (name, handler) => { handlers[name] = handler; },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/planner.js'), 'utf8'), {
    window: {}, document, fetch, AbortController, setTimeout, clearTimeout,
  });
  return { dialog, form, title, intro, handlers };
}

test('a filled hero form opens directly on the follow-up question', () => {
  const ui = planner(async () => ({ ok: false }));
  let prevented = false;
  ui.handlers.submit({ target: { matches: selector => selector === '#project-form', elements: { idea: { value: 'Our support team loses conversations' } } },
    preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(ui.dialog.open, true);
  assert.equal(ui.title.textContent, 'One detail makes this sharper.');
  assert.ok(ui.form.elements.answer);
  assert.equal(ui.form.elements.idea, undefined);
});

test('an old inquiry response cannot disable a reopened contact form', async () => {
  let resolve;
  const ui = planner(() => new Promise(done => { resolve = done; }));
  const open = ui.dialog.parts['.sv-planner__close'];
  ui.handlers.click({ target: { closest: selector => selector === '[data-contact]' ? {} : null }, preventDefault() {} });
  ui.form.elements.name.value = 'Ada';
  ui.form.elements.email.value = 'ada@example.com';
  ui.form.elements.brief.value = 'A project idea';
  const pending = ui.form.onsubmit({ preventDefault() {} });
  open.onclick();
  ui.handlers.click({ target: { closest: selector => selector === '[data-contact]' ? {} : null }, preventDefault() {} });
  resolve({ ok: true });
  await pending;
  assert.equal(ui.dialog.open, true);
  assert.equal(ui.form.querySelector('button[type=submit]').disabled, false);
  assert.equal(ui.form.all().find(child => child.className === 'sv-planner__status').textContent, undefined);
});
