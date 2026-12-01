const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../public/planner.js'), 'utf8'), context);
const { recommend } = context.window.SavtechPlanner;

test('ranks an online shop above a generic website', () => {
  const plan = recommend('I need an online store for handmade products');
  assert.equal(plan.services[0], 'E-commerce');
  assert.match(plan.question, /sell/);
});

test('recognizes automation, mobile, and unknown projects', () => {
  assert.equal(recommend('Automate our internal approvals').services[0], 'AI & Automation');
  assert.equal(recommend('Automate our internal approvals').project, null);
  assert.equal(recommend('Build an iOS mobile app').services[0], 'Mobile Apps');
  assert.equal(recommend('Something new').services.length, 0);
  assert.equal(recommend('Something new').project, null);
});

test('links portfolio work only for a matching product intent', () => {
  const examples = [
    ['Our support team loses customer conversations', 'sav-live', 'Custom Software'],
    ['We need stock and invoicing for distributors', 'erp', 'Custom Software'],
    ['Build task boards to assign work', 'trivio', 'Custom Software'],
    ['Detect objects from a camera feed', 'vision', 'AI & Automation'],
  ];
  for (const [idea, project, service] of examples) {
    const result = recommend(idea);
    assert.equal(result.project, project, idea);
    assert.ok(result.services.includes(service), idea);
  }
  assert.equal(recommend('Developer tooling for coding workflows').project, null);
  assert.equal(recommend('Build a website').project, null);
});

test('keeps the answer in the editable draft', () => {
  assert.match(recommend('Build a website', 'For local restaurants').summary, /For local restaurants/);
});
