import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const assets = new URL('../dist/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('audio/manifest.json', assets)));
const html = readFileSync(new URL('index.html', root), 'utf8');
const helper = readFileSync(new URL('audio-catalog.js', root), 'utf8');
const context = vm.createContext({}); context.window = context;
vm.runInContext(helper, context);
const api = context.AudioCatalog;

test('both sets publish all eight languages, speakers and correct binary hashes', () => {
  assert.equal(manifest.items.length, 32);
  assert.equal(new Set(manifest.items.map(item => item.id)).size, 32);
  for (const backend of ['chatterbox', 'omnivoice']) {
    for (const language of ['pl', 'en', 'de', 'es', 'fr', 'it', 'pt', 'la']) {
      const items = manifest.items.filter(item => item.backend === backend && item.language === language);
      assert.deepEqual(items.map(item => item.speakerId).sort(), ['florian', 'seraphina']);
      for (const item of items) {
        assert.equal(item.path, `audio/${backend}/${language}-${item.speakerId}/audio-rosary.bin`);
        const path = new URL(item.path, assets);
        assert.equal(statSync(path).size, 0x134000);
        assert.equal(item.size, 0x134000);
        assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), item.sha256);
      }
    }
  }
});

test('set changes preserve language and speaker and never fall back across sets', () => {
  const omni = api.select(manifest.items, 'omnivoice', 'pl-florian', 'en');
  assert.equal(omni.id, 'pl-florian-omnivoice');
  assert.equal(api.select(manifest.items, 'chatterbox', omni.id, 'en').id, 'pl-florian');
  assert.equal(api.select(manifest.items, 'omnivoice', '', 'en').id, 'en-seraphina-omnivoice');
  assert.equal(api.select(manifest.items.filter(item => item.backend === 'chatterbox'), 'omnivoice', 'pl-florian', 'pl'), null);
  assert.equal(api.backendOf({ id: 'pl-seraphina' }), 'chatterbox');
});

class Element extends EventTarget {
  constructor(value = '') { super(); this.value = value; this.options = []; }
  setAttribute(name, value) { this[name] = value; }
  set innerHTML(value) { this.options = []; this.value = ''; }
  appendChild(option) { this.options.push(option); }
}

async function page() {
  const ids = ['audioFileSelect', 'audioLanguage', 'audioBackendBle', 'audioBackendUsb',
    'audioVersionHint', 'audioUsbVersionHint', 'firmwareHardware', 'language', 'intentions', 'usbInstallActivate',
    'usbErase', 'usbEraseHint', 'usbEraseWarning'];
  const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
  for (const id of ['audioBackendBle', 'audioBackendUsb']) {
    elements[id].options = ['chatterbox', 'omnivoice'].map(value => ({ value }));
  }
  elements.language.value = 'pl';
  elements.firmwareHardware.value = 'esp32-s3-touch-amoled-1-75';
  const checks = ['firmware','language','intentions','audio','wallpaper'].map(value =>
    Object.assign(new Element(value), { checked: true, parentElement:{}, nextElementSibling:{textContent:value} }));
  Object.assign(elements, { usbMode:new Element('partial'), usbChoices:new Element(), usbProblem:new Element(), usbTitle:new Element(), wallpaperUsb:new Element('painted') });
  elements.usbChoices.querySelectorAll = () => checks;
  for (const element of Object.values(elements)) element.closest = () => ({});
  const button = {}, blobs = new Map(); let serial = 0;
  class TestURL extends URL {
    static createObjectURL(blob) { const id = `blob:test-${serial++}`; blobs.set(id, blob); return id; }
    static revokeObjectURL(id) { blobs.delete(id); }
  }
  const document = Object.assign(new EventTarget(), {
    baseURI: 'https://installer.test/',
    getElementById: id => elements[id],
    createElement: () => new Element(),
    querySelector: selector => selector === 'esp-web-install-button' ? button : null,
  });
  const scope = vm.createContext({ document, URL: TestURL, Blob, Event, console: { log() {} },
    currentLang: 'pl', audioManifest: manifest,
    getTranslation: () => ({ audioVersionHint: 'v{version} {label}' }), i18n: { en: {} },
    customElements: { whenDefined: () => Promise.resolve() },
    t:key=>key, updateIntentionsSummaries() {}, FW_VERSION: 'test', selectedIntentionsBundle: () => null,
    loadAudioManifest: async () => manifest, loadIntentionsCatalog: async () => null,
  });
  scope.window = scope;
  scope.addEventListener = () => {};
  vm.runInContext(helper, scope);
  const start = html.indexOf('      function audioItems()');
  const end = html.indexOf('      async function loadIntentionsCatalog()', start);
  vm.runInContext(html.slice(start, end), scope);
  const targetsStart = html.indexOf('      const FIRMWARE_TARGETS =');
  const targetsEnd = html.indexOf('\n',html.indexOf('      let audioBackend', targetsStart));
  vm.runInContext(html.slice(targetsStart, targetsEnd), scope);
  scope.populateAudioSelectors();
  const usbEnd = html.indexOf('    <!-- Bluetooth uploader');
  const usbStart = html.lastIndexOf('      (() => {', usbEnd);
  vm.runInContext(html.slice(usbStart, html.lastIndexOf('    </script>', usbEnd)), scope);
  await new Promise(resolve => setImmediate(resolve));
  return { scope, elements, checks, button, blobs, readManifest: async () => JSON.parse(await blobs.get(button.manifest).text()) };
}

test('actual page synchronizes both pickers and rebuilds S3 USB image on a BLE set change', async () => {
  const { scope, elements, readManifest } = await page();
  for (const id of ['audioBackendUsb','audioBackendBle']) {
    assert.equal(elements[id].value, 'omnivoice');
    assert.ok(html.includes('id="'+id+'"><option value="omnivoice" selected>'));
  }
  assert.equal(elements.audioLanguage.value, 'pl-seraphina-omnivoice');
  assert.equal(elements.audioFileSelect.value, elements.audioLanguage.value);
  const preset = await readManifest();
  assert.ok(preset.builds[0].parts.some(p=>p.path.endsWith('/audio/omnivoice/pl-seraphina/audio-rosary.bin')));
  elements.audioBackendBle.value = 'chatterbox';
  scope.changeAudioBackend('audioBackendBle');
  elements.audioFileSelect.value = 'de-florian';
  scope.syncAudioSelects('audioFileSelect');
  elements.audioBackendBle.value = 'omnivoice';
  scope.changeAudioBackend('audioBackendBle');
  assert.equal(elements.audioBackendUsb.value, 'omnivoice');
  assert.equal(elements.audioLanguage.value, 'de-florian-omnivoice');
  assert.ok(elements.audioLanguage.options.every(option => option.value.endsWith('-omnivoice')));
  let data = await readManifest();
  assert.equal(data.builds[0].parts.find(part => part.offset === 0xD3F000).path,
    'https://installer.test/audio/omnivoice/de-florian/audio-rosary.bin');
  elements.audioBackendUsb.value = 'chatterbox';
  scope.changeAudioBackend('audioBackendUsb');
  assert.equal(elements.audioFileSelect.value, 'de-florian');
  data = await readManifest();
  assert.equal(data.builds[0].parts.find(part => part.offset === 0xD3F000).path,
    'https://installer.test/audio/chatterbox/de-florian/audio-rosary.bin');
});

test('actual USB manifest excludes audio for C3 and includes selected set for every S3 target', async () => {
  const { elements, readManifest } = await page();
  for (const id of ['esp32-c3-01', 'esp32-s3-touch-amoled-1-75', 'esp32-s3-touch-amoled-1-8-portrait', 'esp32-s3-touch-amoled-1-8-landscape']) {
    elements.firmwareHardware.value = id;
    elements.firmwareHardware.dispatchEvent(new Event('change'));
    const data = await readManifest();
    assert.equal(data.builds[0].parts.some(part => part.offset === 0xD3F000), id !== 'esp32-c3-01');
  }
});

test('BLE uploads the selected backend image and retains recognized-S3 checks', async () => {
  const { scope, elements } = await page();
  const calls = [];
  Object.assign(scope, {
    SERVICE_UUID: 'service', AUDIO_CHAR_UUID: 'audio', S3_AMOLED_HARDWARE_IDS: new Set(['s3']),
    Uint8Array, t: key => key, alert: message => assert.fail(message),
    fetch: async path => { calls.push(['fetch', path]); return { ok: true, arrayBuffer: async () => new ArrayBuffer(4) }; },
    connectBLE: async (...args) => { calls.push(['connect', ...args]); },
    sendNVS: async (...args) => { calls.push(['send', ...args]); },
  });
  vm.runInContext(html.slice(html.indexOf('      async function startAudioBluetooth('),
    html.indexOf('      function crc32(')), scope);
  for (const backend of ['omnivoice', 'chatterbox']) {
    elements.audioBackendBle.value = backend;
    scope.changeAudioBackend('audioBackendBle');
    calls.length = 0;
    await scope.startAudioBluetooth();
    assert.equal(calls[0][1], `audio/${backend}/pl-seraphina/audio-rosary.bin`);
    assert.equal(calls[1][2], 'audio');
    assert.equal(calls[1][3].requiredHardwareIds, scope.S3_AMOLED_HARDWARE_IDS);
    assert.equal(calls[2][2], 'audio-rosary.bin');
  }
  scope.connectBLE = async () => { throw new Error('unsupported board'); };
  calls.length = 0;
  await assert.rejects(scope.startAudioBluetooth(), /unsupported board/);
  assert.ok(!calls.some(call => call[0] === 'send'));
});

test('partial USB writes only selected addresses for every supported combination', async () => {
  const {scope,elements,button,checks,readManifest} = await page();
  const change = el => el.dispatchEvent(new Event('change'));
  assert.match(html, /<option value="partial" id="usbPartial" selected>/);
  assert.equal(html.split('<fieldset id="usbChoices"')[1].split('</fieldset>')[0].match(/type="checkbox" checked/g).length,5);
  assert.ok(checks.every(c=>c.checked));
  const initial=await readManifest();
  assert.equal(initial.smartrosary_partial,true);
  assert.deepEqual(initial.builds[0].parts.map(p=>p.offset).sort(),[65536,0x7F5000,0x83F000,0xD3F000].sort());
  elements.usbMode.value = 'full';
  change(elements.usbMode);
  elements.usbErase.checked = true;
  change(elements.usbErase);
  assert.equal((await readManifest()).smartrosary_erase,true);
  checks[0].checked=false;
  elements.usbMode.value = 'partial';
  change(elements.usbMode);
  assert.equal(elements.usbErase.disabled,true);
  assert.equal(elements.usbErase.checked,false);
  assert.equal(checks[0].checked,false);
  checks.forEach(c=>c.checked=false);
  change(elements.usbChoices);
  assert.equal(button.manifest,'');
  const targets = vm.runInContext('FIRMWARE_TARGETS',scope);
  for (const [id,target] of Object.entries(targets)) {
    checks.forEach(c=>c.checked=false);
    elements.firmwareHardware.value = id;
    change(elements.firmwareHardware);
    assert.equal(button.manifest,'');
    assert.equal(checks[3].disabled,target.audioOffset === null);
    const offsets = [65536,target.languageOffset,target.intentionsOffset,target.audioOffset,
      target.parts.find(p=>p.path.endsWith('littlefs.bin')).offset];
    scope.selectedIntentionsBundle = () => null;
    checks[2].checked = true;
    change(elements.usbChoices);
    assert.equal(button.manifest,'');
    scope.selectedIntentionsBundle = () => ({data:new Uint8Array(20480)});
    for (let mask=1; mask<32; mask++) {
      if (!target.audioOffset && (mask & 8)) continue;
      checks.forEach((c,i)=>c.checked=Boolean(mask & (1<<i)));
      elements.usbErase.checked = true;
      change(elements.usbChoices);
      const data = await readManifest();
      assert.equal(data.smartrosary_partial,true);
      assert.equal(data.smartrosary_erase,false);
      assert.deepEqual(data.builds[0].parts.map(p=>p.offset).sort(),
        offsets.filter((_,i)=>checks[i].checked).sort());
    }
  }
});

test('only New device presets erase, preserves opt-out and clears it on Back', async () => {
  const {scope,elements,readManifest}=await page();
  const {usbMode:mode,usbErase:erase,usbEraseWarning:warning}=elements;
  const change=el=>el.dispatchEvent(new Event('change'));
  const query=scope.document.querySelector;
  let fresh=true, choosing=true;
  scope.document.querySelector=selector=>selector==='main[data-new-device]' ? fresh :
    selector==='main[data-choosing]' ? choosing : query(selector);
  warning.textContent='Erase all user data';
  mode.value='full';
  change(mode);
  choosing=false;
  async function check(expected) {
    const data=await readManifest();
    assert.equal(erase.checked,expected);
    assert.equal(warning.hidden,!expected);
    assert.equal(data.smartrosary_erase,expected);
    assert.equal(data.smartrosary_warning,expected?warning.textContent:undefined);
    assert.equal(data.new_install_prompt_erase,true);
  }
  await check(true);
  for(const expected of [true,false]){
    if(!expected){erase.checked=false;change(erase);}
    change(elements.firmwareHardware);
    change(elements.wallpaperUsb);
    scope.document.dispatchEvent(new Event('usb-locale'));
    await check(expected);
  }
  erase.checked=true;
  change(erase);
  mode.value='partial';
  change(mode);
  await check(false);
  mode.value='full';
  change(mode);
  await check(false);
  choosing=true;
  change(mode);
  await check(true);
  fresh=false;
  mode.value='partial';
  change(mode);
  await check(false);
  assert.equal(erase.disabled,true);
  mode.value='full';
  change(mode);
  await check(false);
});

test('detected first installation replaces the partial manifest only after fresh consent', async () => {
  const {scope,elements,readManifest} = await page();
  const dispatch = () => {
    const detail = {device:elements.firmwareHardware.value, detected:true};
    scope.document.dispatchEvent(Object.assign(new Event('usb-first-install'),{detail}));
    return detail.choice;
  };
  elements.usbEraseWarning.textContent = 'All data will be lost';
  scope.confirm = message => { assert.match(message,/All data will be lost/); return false; };
  assert.equal(await dispatch(), undefined);
  assert.equal((await readManifest()).smartrosary_partial,true);
  assert.equal(elements.usbErase.checked,false);
  scope.confirm = () => true;
  const full = await dispatch();
  assert.equal(full.smartrosary_partial,false);
  assert.equal(full.smartrosary_erase,true);
  assert.ok(full.builds[0].parts.some(p => p.offset===0x8000));
  assert.equal(elements.usbMode.value,'full');
  scope.document.dispatchEvent(new Event('usb-locale'));
  assert.equal(elements.usbErase.checked,false);
});

test('manual first-use question supports keeping exclusions, cancelling or explicit full erase',async()=>{
  const {scope,elements,checks,readManifest}=await page();
  const question=elements.usbQuestion=new Element();
  checks[0].checked=false;
  elements.usbChoices.dispatchEvent(new Event('change'));
  elements.usbEraseWarning.textContent='Erase all user data';
  const ask=answer=>{
    question.showModal=()=>{question.returnValue=answer;question.dispatchEvent(new Event('close'));};
    const detail={device:elements.firmwareHardware.value,detected:false};
    scope.document.dispatchEvent(Object.assign(new Event('usb-first-install'),{detail}));
    return detail.choice;
  };
  assert.equal(await ask('keep'),'keep');
  assert.equal(await ask('cancel'),undefined);
  scope.confirm=()=>false;
  assert.equal(await ask('new'),undefined);
  assert.equal((await readManifest()).smartrosary_partial,true);
  assert.equal(checks[0].checked,false);
  scope.confirm=()=>true;
  const full=await ask('new');
  assert.equal(full.smartrosary_erase,true);
  assert.ok(full.builds[0].parts.some(p=>p.offset===0x10000));
});

test('all three guided samples match the pinned voice recordings', () => {
  for (const voice of manifest.items) {
    for (const clip of ['020.mp3','030.mp3','040.mp3']) {
      const file = voice.path.replace('audio-rosary.bin',clip);
      const source = file.replace(/^audio\//,'sources/smartrosary-audio/');
      assert.deepEqual(readFileSync(new URL(file,assets)),readFileSync(new URL(source,root)));
    }
  }
});
