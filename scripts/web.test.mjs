import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { Script } from 'node:vm';

test('release includes the theme, license, local dependencies and all entry points', () => {
  new Script(readFileSync('dist/design/site.js','utf8'));
  for (const name of ['LICENSE','README-LICENSES.md','design/base.css']) assert.ok(existsSync('dist/'+name),name);
  for (const name of ["index.html"]) {
    const file = join('dist',name);
    const html = readFileSync(file,'utf8');
    assert.match(html,/design\/site\.js/);
    assert.match(html,/id="sr-mode"/);
    assert.ok(html.includes('sr-home" href="https://drlechk.github.io/smartrosary/" aria-label="Smart Rosary"'),name);
    for(const [,url] of html.matchAll(/<(?:script|img|link)\b[^>]*?\s(?:src|href)="([^"]+)"/g)) {
      if (/^(?:https?:|data:|\/\/|#|\$)/.test(url)) continue;
      const path = normalize(join(dirname(file),url.split('?')[0]));
      assert.ok(path.startsWith('dist/') && existsSync(path),path);
    }
  }
});

import { build } from 'esbuild';
import { runInNewContext } from 'node:vm';

async function themeHarness({ systemDark = false, saved, blocked = false } = {}) {
  const bundle = await build({
    entryPoints: ['src/theme.ts'], write: false, format: 'iife', globalName: 'theme'
  });
  const button = new EventTarget();
  button.setAttribute = (name, value) => { button[name] = value; };
  const preference = new EventTarget();
  preference.matches = systemDark;
  const root = { lang: 'de-DE', dataset: {}, classList: { toggle() {} } };
  let render;
  const context = {
    document: {
      documentElement: root, body: { classList: root.classList },
      querySelector: id => id === '#sr-mode' ? button : null, dispatchEvent() {}
    },
    matchMedia: () => preference, CustomEvent,
    MutationObserver: class {
      constructor(fn) { render = fn; }
      observe() {}
    },
    localStorage: {
      getItem() { if (blocked) throw Error('blocked'); return saved; },
      setItem(key, value) { if (blocked) throw Error('blocked'); saved = value; }
    }
  };
  runInNewContext(bundle.outputFiles[0].text, context);
  context.theme.enableTheme();
  return { button, preference, root, render, saved: () => saved };
}

test('system changes apply until the user chooses a theme, even with storage blocked', async () => {
  const { root, button, preference } = await themeHarness({ blocked: true });
  assert.equal(root.dataset.srTheme, 'light');
  preference.matches = true;
  preference.dispatchEvent(new Event('change'));
  assert.equal(root.dataset.srTheme, 'dark');
  button.dispatchEvent(new Event('click'));
  preference.dispatchEvent(new Event('change'));
  assert.equal(root.dataset.srTheme, 'light');
});

test('saved choice wins over system settings and translated labels track the next action', async () => {
  const { root, button, render, saved } = await themeHarness({ saved: 'dark' });
  assert.equal(button['aria-label'], 'Heller Modus');
  button.dispatchEvent(new Event('click'));
  assert.equal(saved(), 'light');
  assert.equal(button.title, 'Dunkler Modus');
  const translations = new Set();
  for (const lang of ['en','pl','de','fr','pt','it','la','es']) {
    root.lang = lang;
    render();
    translations.add(button['aria-label']);
    assert.equal(button.title, button['aria-label']);
  }
  assert.equal(translations.size, 8);
  root.lang = 'unknown';
  render();
  assert.equal(button.title, 'Dark mode');
});

test('device feedback follows the last content card outside the sticky header', () => {
  const html = readFileSync('dist/index.html','utf8');
  const feedback = html.indexOf('class="sr-messages"');
  assert.ok(feedback > html.lastIndexOf('class="card'));
  assert.ok(html.indexOf('id="globalStatus"') > feedback);
  assert.match(html.slice(feedback),/role="status"/);
});

test('Waveshare preview follows firmware orientation and clears stale hardware', async () => {
  const {buildSync} = await import('esbuild');
  const code = buildSync({entryPoints:['src/device-preview.ts'],bundle:true,write:false}).outputFiles[0].text;
  const screen={removeAttribute(name){delete this[name]}};
  const link={dataset:{},href:'https://example.test/guide',querySelector:()=>screen};
  let publish;
  new Script(code).runInNewContext({URL,document:{querySelector:()=>link,documentElement:{lang:'pl'},
    addEventListener(name,fn){assert.equal(name,'sr-hardware');publish=detail=>fn({detail})}}});
  for (const shape of ['portrait','landscape']) {
    const id='esp32-s3-touch-amoled-1-8-'+shape;
    publish(id);
    assert.equal(link.hidden,false);
    assert.equal(new URL(link.href).searchParams.get('device'),id);
    assert.equal(new URL(link.href).searchParams.get('lang'),'pl');
    assert.equal(screen.src,'design/rosary-'+shape+'.webp');
    assert.ok(existsSync('dist/'+screen.src));
    publish(shape==='portrait'?'esp32-c3-01':null);
    assert.equal(link.hidden,true);
    assert.equal(screen.src,undefined);
  }
});

test('first installation defaults to portrait, with audio instructions only on S3', async () => {
  const { buildSync } = await import('esbuild');
  const source=buildSync({entryPoints:['src/installation.ts'],bundle:true,format:'iife',globalName:'guide',write:false}).outputFiles[0].text;
  const api=new Script(source+';guide').runInNewContext({});
  const html=readFileSync('dist/index.html','utf8');
  assert.match(html,/value="esp32-s3-touch-amoled-1-8-portrait" selected/);
  const titles=new Set();
  for(const lang of ['en','pl','de','es','fr','pt','it']){
    for(const model of ['esp32-c3-01','esp32-s3-touch-amoled-1-75','esp32-s3-touch-amoled-1-8-portrait','esp32-s3-touch-amoled-1-8-landscape']){
      const guide=api.installation(lang,model,model);
      titles.add(guide.title);
      assert.equal(guide.steps.length,6);
      assert.ok(guide.steps[1].includes(model));
      assert.equal(guide.steps[3].includes('OmniVoice'),model!=='esp32-c3-01');
      assert.equal(!!guide.voice,model!=='esp32-c3-01');
      if(guide.voice){
        assert.ok(guide.steps[3].includes(guide.voice.example));
        assert.match(guide.voice.update,/Bluetooth/);
        const copy=readFileSync('i18n/'+lang+'.js','utf8');
        for(const key of ['audioTitle','connectUpload']){
          const label=copy.match(new RegExp(key+': "([^"]+)"'))[1];
          assert.ok(guide.voice.update.includes(label),lang+' '+label);
        }
      }
      const labels = readFileSync('i18n/'+lang+'.js','utf8');
      assert.ok(guide.steps[4].includes(labels.match(/usbEraseLabel: "([^"]+)"/)[1]));
      assert.ok(guide.steps[4].includes(labels.match(/connectUpload: "([^"]+)"/)[1]));
    }
  }
  assert.equal(titles.size,7);
});
