import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const stored = new Map();
const documentListeners = new Map();
const windowListeners = new Map();
const controls = [];
const themeMeta = {content:'#f8f9fc', setAttribute(name, value) { this[name] = value; }};
const media = {
  matches:true,
  listener:null,
  addEventListener(type, listener) { if (type === 'change') this.listener = listener; },
};

function createButton() {
  const attributes = new Map();
  const listeners = new Map();
  const use = {href:'', setAttribute(name, value) { this[name] = value; }};
  return {
    dataset:{},
    className:'',
    classList:{add(name) { this.value = name; }},
    set innerHTML(value) { this.markup = value; },
    querySelector(selector) { return selector === 'use' ? use : null; },
    setAttribute(name, value) { attributes.set(name, value); },
    getAttribute(name) { return attributes.get(name); },
    addEventListener(type, listener) { listeners.set(type, listener); },
    click() { listeners.get('click')?.(); },
    use,
  };
}

globalThis.window = globalThis;
window.matchMedia = () => media;
window.addEventListener = (type, listener) => windowListeners.set(type, listener);
window.dispatchEvent = event => { window.lastEvent = event; return true; };
globalThis.CustomEvent = class CustomEvent {
  constructor(type, init) { this.type = type; this.detail = init?.detail; }
};
Object.defineProperty(globalThis, 'localStorage', {value:{
  getItem:key => stored.get(key) ?? null,
  setItem:(key, value) => stored.set(key, value),
  removeItem:key => stored.delete(key),
}});
globalThis.document = {
  documentElement:{dataset:{}, style:{}},
  body:{append(button) { controls.push(button); }},
  querySelector(selector) {
    if (selector === 'meta[name="theme-color"]') return themeMeta;
    if (selector === '[data-vm-theme]') return controls[0] || null;
    return null;
  },
  querySelectorAll(selector) {
    if (selector === '[data-vm-theme]') return controls;
    if (selector === 'meta[name="theme-color"]') return [themeMeta];
    return [];
  },
  createElement(tag) { assert.equal(tag, 'button'); return createButton(); },
  addEventListener(type, listener) { documentListeners.set(type, listener); },
};

const initSource = fs.readFileSync(new URL('../public/assets/theme-init.js', import.meta.url), 'utf8');
eval(initSource);
const source = fs.readFileSync(new URL('../public/assets/theme.js', import.meta.url), 'utf8');
eval(source);
documentListeners.get('DOMContentLoaded')();
window.vmReactHydrated = true;
windowListeners.get('vm-react-hydrated')();

test('the blocking initializer follows the system theme before mounting a toggle', () => {
  assert.equal(document.documentElement.dataset.theme, 'dark');
  assert.equal(document.documentElement.style.colorScheme, 'dark');
  assert.equal(themeMeta.content, '#121212');
  assert.equal(controls.length, 1);
  assert.equal(controls[0].getAttribute('aria-label'), '라이트 모드로 전환');
  assert.equal(controls[0].getAttribute('aria-pressed'), 'true');
  assert.equal(controls[0].use.href, '/assets/icons.svg#sun');
});

test('manual switching persists and updates the browser chrome color', () => {
  controls[0].click();
  assert.equal(stored.get('vm-theme'), 'light');
  assert.equal(window.vmTheme.current(), 'light');
  assert.equal(document.documentElement.dataset.theme, 'light');
  assert.equal(themeMeta.content, '#f8f9fc');
  assert.equal(controls[0].getAttribute('aria-label'), '다크 모드로 전환');
  assert.equal(controls[0].use.href, '/assets/icons.svg#moon');
  assert.equal(window.lastEvent.type, 'vm-theme-change');
  assert.deepEqual(window.lastEvent.detail, {theme:'light'});
});

test('system mode can be restored and follows preference changes', () => {
  media.matches = true;
  assert.equal(window.vmTheme.useSystem(), 'dark');
  assert.equal(stored.has('vm-theme'), false);
  media.matches = false;
  media.listener();
  assert.equal(window.vmTheme.current(), 'light');
});

test('invalid explicit themes are rejected', () => {
  assert.equal(window.vmTheme.set('sepia'), false);
  assert.equal(window.vmTheme.current(), 'light');
});

test('dark surfaces use a neutral charcoal palette while blue remains the accent', () => {
  const themeCss = fs.readFileSync(new URL('../public/assets/theme.css', import.meta.url), 'utf8');
  const productCss = fs.readFileSync(new URL('../public/assets/product-ui.css', import.meta.url), 'utf8');
  assert.match(themeCss, /--vm-theme-bg:\s*#121212/);
  assert.match(themeCss, /--vm-theme-surface:\s*#1c1c1c/);
  assert.match(themeCss, /--vm-theme-line:\s*#333333/);
  assert.match(themeCss, /--blue:\s*#315bfb/);
  assert.match(themeCss, /--vm-theme-accent:\s*#5f7cf6/);
  assert.match(productCss, /--tool-page:\s*#151515/);
  assert.match(productCss, /--tool-surface:\s*#1c1c1c/);
  assert.match(productCss, /--tool-blue:\s*#5f7cf6/);
  assert.match(productCss, /\.mcp-connect-actions \.button:not\(\.primary\)\s*\{[^}]*background:\s*var\(--tool-surface-soft\)/s);
  assert.match(themeCss, /html\[data-theme="dark"\] \.handoff-service\s*\{[^}]*background:\s*var\(--vm-theme-surface\)/s);
  assert.doesNotMatch(themeCss, /html\[data-theme="dark"\] \.handoff-service\s*\{[^}]*background:\s*linear-gradient/s);
  assert.match(themeCss, /html\[data-theme="dark"\] \.agent-guide-directory-card\s*\{[^}]*background:\s*var\(--vm-theme-surface\)/s);
  assert.doesNotMatch(themeCss, /--vm-theme-bg:\s*#0b101b/);
});

test('landing graph core labels remain centered when they wrap', () => {
  const styleCss = fs.readFileSync(new URL('../public/assets/style.css', import.meta.url), 'utf8');
  assert.match(styleCss, /\.landing-page \.memory-core>span\s*\{[^}]*line-height:\s*1\.25[^}]*text-wrap:\s*balance/s);
  assert.match(styleCss, /\.landing-page \.memory-core strong,[\s\S]*?\.landing-page \.memory-core>span\s*\{[^}]*width:\s*100%[^}]*text-align:\s*center/s);
});

test('landing content is composed as numbered presentation frames', () => {
  const template = fs.readFileSync(new URL('../templates/index.html', import.meta.url), 'utf8');
  const styleCss = fs.readFileSync(new URL('../public/assets/style.css', import.meta.url), 'utf8');
  const sourceSlides = [...template.matchAll(/data-slide="(\d{2})"/g)].map(match => match[1]);
  assert.deepEqual(sourceSlides, ['01', '02', '03', '04', '05', '06', '07', '08', '09']);
  assert.match(styleCss, /\.landing-page \.presentation-slide\s*\{[^}]*min-height:min\(760px,calc\(100svh - 112px\)\)[^}]*border-top:5px solid var\(--blue\)/s);
  assert.match(styleCss, /@media\(max-width:720px\)[\s\S]*?\.landing-page \.presentation-slide\s*\{[^}]*width:100%[^}]*border-radius:0[^}]*box-shadow:none/s);
  assert.match(styleCss, /\.landing-page \.surface-provider-list\.is-landing-summary\s*\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/s);
});
