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

test('the Marian emblem stays independent of hardware and orientation', () => {
  const page = readFileSync('dist/index.html','utf8');
  assert.match(page, /class="sr-mini"[^]*?class="sr-marian" src="favicon.svg"/);
  assert.doesNotMatch(page, /class="sr-connected"/);
  assert.doesNotMatch(readFileSync('dist/design/site.js','utf8'), /sr-connected/);
});

test('first installation defaults to portrait, with audio instructions only on S3', async () => {
  const { buildSync } = await import('esbuild');
  const source=buildSync({entryPoints:['src/installation.ts'],bundle:true,format:'iife',globalName:'guide',write:false}).outputFiles[0].text;
  const api=new Script(source+';guide').runInNewContext({});
  for(const hash of ['', '#otaFwBox', '#otaAudioBox', '#usbBox', '#installation']){
    assert.equal(api.initialTransport(true,hash),'USB');
    assert.equal(api.initialTransport(false,hash),['#usbBox','#installation'].includes(hash)?'USB':'Bluetooth');
  }
  const html=readFileSync('dist/index.html','utf8');
  assert.match(html,/value="esp32-s3-touch-amoled-1-8-portrait" selected/);
  const titles=new Set();
  for(const lang of ['en','pl','de','es','fr','pt','it']){
    for(const model of ['esp32-c3-01','esp32-s3-touch-amoled-1-75','esp32-s3-touch-amoled-1-8-portrait','esp32-s3-touch-amoled-1-8-landscape']){
      const guide=api.installation(lang,model,model);
      const fresh=api.installation(lang,model,model,true);
      assert.equal(fresh.voice,null);
      assert.equal(fresh.update,'');
      assert.doesNotMatch(fresh.steps.join(' '),/Bluetooth/i);
      assert.match(fresh.steps[0],/USB/);
      assert.match(guide.steps[0],/Bluetooth.*USB/);
      assert.equal(fresh.steps[6],guide.steps[6]);
      titles.add(guide.title);
      assert.equal(!!guide.battery,model.includes('1-8-'));
      if(guide.battery) assert.match(guide.battery.href,/QyjqcGFo9sU$/);
      assert.equal(guide.steps.length,10);
      assert.match(guide.steps[4],/AMOLED/);
      assert.ok(guide.steps[5].length > 0);
      assert.deepEqual(fresh.steps.slice(3),guide.steps.slice(3));
      assert.equal(fresh.steps[7],guide.steps[7]);
      for(const token of ['USB JTAG/serial debug unit','COM3','cu.usbmodem','/dev/ttyACM0','/dev/ttyUSB0']){
        assert.ok(guide.steps[7].includes(token));
      }
      assert.ok(guide.steps[7].includes(guide.port.check));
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
      assert.ok(guide.steps[6].includes(labels.match(/usbEraseLabel: "([^"]+)"/)[1]));
      assert.ok(guide.steps[6].includes(labels.match(/connectUpload: "([^"]+)"/)[1]));
    }
  }
  assert.equal(titles.size,7);
});

test('Bluetooth links to single images and USB without offering a package upload', () => {
  const panel = readFileSync('dist/index.html','utf8').split('id="otaWallpaperBox"')[1].split('id="usbBox"')[0];
  assert.match(panel, /id="wallpaperWarning" data-wp="wallpaperPackHint"/);
  assert.match(panel, /href="#usbBox"/);
  assert.doesNotMatch(panel, /uploadBtn|wallpaperBle|previewBle|<select/);
  assert.match(readFileSync('dist/index.html','utf8'), /id="wallpaperUsb"/);
  assert.ok(panel.includes('https://drlechk.github.io/smartrosary-dashboard/#wpTitle'));
  assert.ok(panel.includes('https://drlechk.github.io/smartrosary/app.html'));
  for (const lang of ['en','pl','de','es','fr','pt','it']) {
    const window = {};
    new Script(readFileSync('dist/i18n/'+lang+'.js','utf8')).runInNewContext({window});
    const strings = window.SmartRosaryLocales[lang]('1.75','1');
    assert.match(strings.wallpaperPackHint, /USB/);
    for (const [,key] of panel.matchAll(/data-wp="([^"]+)"/g)) assert.ok(strings[key],lang+' '+key);
  }
});

test('both setup choices precede USB and Bluetooth in every installer language', () => {
  const page=readFileSync('dist/index.html','utf8');
  assert.match(page, /<main class="content" data-choosing>/);
  const gate=page.match(/<section id="deviceStart"[\s\S]*?<\/section>/)[0];
  assert.ok(page.indexOf(gate)<page.indexOf('<div class="action-grid"'));
  assert.deepEqual([...gate.matchAll(/data-install="([^"]+)"/g)].map(match=>match[1]), ['full','partial']);
  for(const lang of ['de','en','fr','pl','es','it','pt']){
    const window={};
    new Script(readFileSync('dist/i18n/'+lang+'.js','utf8')).runInNewContext({window});
    const strings=window.SmartRosaryLocales[lang]('1','1');
    for(const [,key] of gate.matchAll(/id="(start\w+)"/g)) assert.ok(strings[key],lang+' '+key);
    assert.ok(strings.startBack, lang);
    assert.notEqual(strings.startExisting,strings.startNew);
  }
});

test('guided setup uses the USB targets and translated labels in every locale', () => {
  const page=readFileSync('dist/index.html','utf8');
  assert.match(page,/id="setupActions"[\s\S]*id="stepBack"[\s\S]*id="stepBar"[\s\S]*id="stepNext"[\s\S]*id="setupHeader"/);
  const models=[...page.matchAll(/data-model="([^"]+)"/g)].map(m=>m[1]);
  const options=page.match(/<select id="firmwareHardware">([\s\S]*?)<\/select>/)[1];
  assert.deepEqual(models,[...options.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]));
  assert.match(options.trim(),/^<option value="esp32-s3-touch-amoled-1-8-portrait" selected>/);
  for(const lang of ['de','en','fr','pl','es','it','pt']){
    const window={};
    new Script(readFileSync('dist/i18n/'+lang+'.js','utf8')).runInNewContext({window});
    const strings=window.SmartRosaryLocales[lang]('1','1');
    for(const [,key] of page.matchAll(/data-copy="(\w+)"/g)) assert.ok(strings[key],lang+' '+key);
    assert.match(strings.firstComputer,/Linux/);
    assert.match(strings.androidNeed,/OTG/);
    assert.match(strings.androidHint,/1\.8 V2/);
    assert.match(strings.startNewHint,/Android/);
    assert.notEqual(strings.guided,strings.expert);
  }
});

test('the optional storage tip specifies the card type, capacity and filesystem in every installer language',()=>{
  for(const lang of ['de','en','es','fr','it','pl','pt']) {
    const window = {};
    new Script(readFileSync('dist/i18n/'+lang+'.js','utf8')).runInNewContext({window});
    const {sdExpand} = window.SmartRosaryLocales[lang]('2.0','1.54');
    assert.match(sdExpand,/microSDHC.*32 G[Bo].*FAT32/u,lang);
  }
});

test('Bluetooth voice packages never inherit a hidden USB tone selection', () => {
  const page = readFileSync('index.html','utf8');
  const audio = page.slice(page.indexOf('id="otaAudioBox"'),page.indexOf('id="separateSounds"'));
  assert.match(audio,/id="audioFileSelect"/);
  assert.doesNotMatch(audio,/data-tones|toneOptions/);
  assert.equal(page.match(/<details data-tones/g)?.length,1);
  assert.equal(page.match(/id="toneOptions"/g)?.length,1);
  const send = page.slice(page.indexOf('async function startAudioBluetooth'),page.indexOf('function crc32',page.indexOf('async function startAudioBluetooth')));
  assert.match(send,/const path = audio.path/);
  assert.doesNotMatch(send,/soundPicker/);
});

test('the published entry point declares its own canonical URL', () => {
  const head = readFileSync('dist/index.html', 'utf8').split('</head>')[0];
  assert.deepEqual(head.match(/<link rel="canonical"[^>]*>/g), [
    '<link rel="canonical" href="https://drlechk.github.io/smartrosary-web-installer/">'
  ]);
  assert.doesNotMatch(head, /noindex/i);
});

test('optional skill downloads work independently of firmware transport and API availability', () => {
  const page=readFileSync('dist/index.html','utf8');
  assert.match(page, /id="skillIntro"[\s\S]*id="skillOpen"/);
  const dialog=page.match(/<dialog id="skillDialog"[\s\S]*?<\/dialog>/)[0];
  for(const name of ['smartrosary-webmcp','smartrosary-codex']){
    assert.ok(dialog.includes('https://github.com/drlechk/smartrosary-mcp/releases/latest/download/'+name+'.zip'));
  }
  for(const lang of ['de','en','fr','pl','es','it','pt'])for(const theme of ['light','dark']){
    assert.ok(existsSync('dist/design/skill/'+lang+'-list-'+theme+'.png'));
  }
  // The guided completion offer depends on the pinned ESP Web Tools close event.
  const button=readFileSync('dist/vendor/esp-web-tools/install-button.js','utf8');
  const vendor=button.match(/install-dialog-[\w-]+\.js/)[0];
  const installer=readFileSync('dist/vendor/esp-web-tools/'+vendor,'utf8');
  assert.match(installer,/this\._installState=\w+,"finished"===\w+\.state/);
  assert.match(installer,/this,"closed"/);
});
