import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const context = vm.createContext({ TextEncoder, TextDecoder, Uint8Array, ArrayBuffer, DataView });
context.window = context;
for (const file of ['intentions-nvs.js', 'intentions-catalog.js']) {
  vm.runInContext(readFileSync(new URL(file, root), 'utf8'), context);
}
const { IntentionsCatalog: catalogApi, IntentionsNVS: nvs } = context;
const plain = value => JSON.parse(JSON.stringify(value));
const item = (id, entries) => ({ id, label: id, count: entries.length, entries });
const catalog = { items: [
  item('single', [{ title: 'Życie', desc: 'Módlmy się za rodzinę.\nMiłość 🕊️' }]),
  item('package', [{ title: 'January', desc: 'Peace' }, { title: 'February', desc: 'Hope' }]),
] };

test('combines singles and packages once in catalog order and preserves UTF-8', () => {
  const bundle = catalogApi.buildSelection(catalog, ['package', 'single', 'single']);
  assert.equal(bundle.data.length, 20480);
  assert.equal(bundle.filename, 'nvs-intentions-selection.bin');
  assert.deepEqual(plain(nvs.parseIntentions(bundle.data)), plain(bundle.model));
  assert.deepEqual(plain(bundle.model.titles), ['Życie', 'January', 'February']);
  assert.ok(bundle.data.slice(-4096).every(byte => byte === 255), 'reserved page is erased');
});

test('empty selection omits optional intentions', () => {
  assert.equal(catalogApi.buildSelection(catalog, []), null);
});

test('rejects missing, duplicate and malformed catalog entries', () => {
  for (const value of [null, {}, { items: [] }, { items: [catalog.items[0], catalog.items[0]] },
    { items: [item('bad', [{ title: 'x', desc: null }])] },
    { items: [{ ...catalog.items[0], count: 2 }] }]) {
    assert.throws(() => catalogApi.validateCatalog(value), /intentionsCatalogError/);
  }
  assert.throws(() => catalogApi.buildSelection(catalog, ['missing']), /intentionsCatalogError/);
});

test('allows 32 entries, rejects 33 before building a partition', () => {
  const entries = Array.from({ length: 32 }, (_, i) => ({ title: `Title ${i}`, desc: '' }));
  const value = { items: [item('32', entries), catalog.items[0]] };
  assert.equal(catalogApi.buildSelection(value, ['32']).model.numIntentions, 32);
  assert.throws(() => catalogApi.buildSelection(value, ['32', 'single']), /intentionsTooMany/);
});

test('rejects text overflow instead of truncating the NVS image', () => {
  const value = { items: [item('large', [{ title: 'Long', desc: 'ą'.repeat(12000) }])] };
  assert.throws(() => catalogApi.buildSelection(value, ['large']), /intentionsTooLarge/);
});

// Independent bitwise CRC calculation verifies the firmware's NVS wire contract.
function crc(bytes) {
  let result = 0;
  for (const byte of bytes) {
    result ^= byte;
    for (let bit = 0; bit < 8; bit++) result = (result >>> 1) ^ ((result & 1) ? 0xedb88320 : 0);
  }
  return (result ^ 0xffffffff) >>> 0;
}
test('multipage text has valid page, entry and data CRCs', () => {
  const value = { items: [item('pages', [{ title: 'Za pokój', desc: 'Świat 🕊️\n'.repeat(600) }])] };
  const { data, model } = catalogApi.buildSelection(value, ['pages']);
  assert.deepEqual(plain(nvs.parseIntentions(data)), plain(model));
  const view = new DataView(data.buffer);
  for (let page = 0; page < 4; page++) {
    const base = page * 4096;
    assert.equal(view.getUint32(base + 28, true), crc(data.slice(base + 4, base + 28)));
    for (let index = 0; index < 126;) {
      const off = base + 64 + index * 32;
      const entry = data.slice(off, off + 32);
      if (entry.every(byte => byte === 255)) break;
      assert.equal(view.getUint32(off + 4, true), crc([...entry.slice(0, 4), ...entry.slice(8)]));
      if (entry[1] === 0x42) {
        const size = view.getUint16(off + 24, true);
        assert.equal(view.getUint32(off + 28, true), crc(data.slice(off + 32, off + 32 + size)));
      }
      index += entry[2];
    }
  }
});

const html = readFileSync(new URL('index.html', root), 'utf8');
const inlineScripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(match => match[1]);
test('all inline installer scripts parse', () => {
  for (const script of inlineScripts) new vm.Script(script);
});

function element(value = '') {
  return { value, disabled: false, listeners: {}, addEventListener(type, fn) { this.listeners[type] = fn; } };
}
test('USB manifest uses one generated NVS image, correct hardware offset and revokes stale URLs', async () => {
  const elements = { firmwareHardware: element('c3'), language: element('pl'), intentions: element(),
    audioLanguage: element(), usbInstallActivate: element(),
    usbErase: { ...element(), checked:true, setAttribute(key,value) { this[key]=value; } },
    usbEraseHint: {id:'usbEraseHint'}, usbEraseWarning: {id:'usbEraseWarning', textContent:'All data will be lost.'} };
  const handlers = {};
  const button = {};
  const blobs = new Map();
  const revoked = [];
  let sequence = 0;
  let selection = catalogApi.buildSelection(catalog, ['single', 'package']);
  const target = (offset) => ({ label: 'Rosary', chipFamily: 'ESP32', languageOffset: 0x9000,
    intentionsOffset: offset, audioOffset: null, parts: [{ path: 'firmware.bin', offset: 0x10000 }] });
  class TestURL extends URL {}
  TestURL.createObjectURL = blob => { const url = `blob:https://example.com/${++sequence}`; blobs.set(url, blob); return url; };
  TestURL.revokeObjectURL = url => { revoked.push(url); blobs.delete(url); };
  const sandbox = vm.createContext({ Blob, URL: TestURL, console: { log() {} },
    customElements: { whenDefined: () => Promise.resolve() },
    window: { addEventListener(type, handler) { handlers[type] = handler; } },
    t: key => key === 'usbEraseAction' ? 'Erase all and install' : '',
    document: { baseURI: 'https://example.com/installer/', querySelector: () => button,
      addEventListener(type, handler) { handlers[type] = handler; },
      getElementById: id => elements[id] },
    FIRMWARE_TARGETS: { c3: target(0x2f0000), s3: target(0x7f0000) }, FW_VERSION: 'test',
    selectedIntentionsBundle: () => { if (selection instanceof Error) throw selection; return selection; },
    selectedAudioItem: () => null, loadAudioManifest: async () => null,
    loadIntentionsCatalog: async () => null, updateIntentionsSummaries() {} });
  vm.runInContext(inlineScripts.find(script => script.includes('function absoluteParts')), sandbox);
  await new Promise(resolve => setImmediate(resolve));
  const manifest = await blobs.get(button.manifest).text().then(JSON.parse);
  const part = manifest.builds[0].parts.find(part => part.offset === 0x2f0000);
  assert.equal(manifest.builds[0].parts.filter(part => part.path.startsWith('blob:')).length, 1);
  assert.deepEqual(new Uint8Array(await blobs.get(part.path).arrayBuffer()), selection.data);
  assert.equal(manifest.builds[0].parts[0].path, 'https://example.com/installer/firmware.bin');
  const current = () => blobs.get(button.manifest).text().then(JSON.parse);
  assert.equal(manifest.smartrosary_erase, false);
  assert.equal(manifest.new_install_prompt_erase, true);
  assert.equal(manifest.new_install_improv_wait_time, 0);
  assert.equal(elements.usbErase.checked, false);
  assert.equal(elements.usbEraseWarning.hidden, true);
  const checkErase = () => {
    elements.usbErase.checked = true;
    elements.usbErase.listeners.change();
  };
  checkErase();
  const destructive = await current();
  assert.equal(destructive.smartrosary_erase, true);
  assert.equal(destructive.smartrosary_warning, elements.usbEraseWarning.textContent);
  assert.equal(destructive.smartrosary_action, 'Erase all and install');
  assert.equal(elements.usbEraseWarning.hidden, false);
  assert.equal(elements.usbErase['aria-describedby'], 'usbEraseWarning');
  elements.usbErase.checked = false;
  elements.usbErase.listeners.change();
  assert.equal((await current()).smartrosary_erase, false);
  assert.equal(elements.usbEraseWarning.hidden, true);
  checkErase();
  handlers.closed({target:{localName:'ewt-install-dialog'}});
  assert.equal((await current()).smartrosary_erase, false);
  checkErase();
  handlers.pageshow({persisted:true});
  assert.equal((await current()).smartrosary_erase, false);
  checkErase();
  const oldManifest = button.manifest;
  elements.firmwareHardware.value = 's3';
  elements.firmwareHardware.listeners.change();
  assert.ok(revoked.includes(part.path));
  assert.ok(revoked.includes(oldManifest));
  const s3 = JSON.parse(await blobs.get(button.manifest).text());
  assert.equal(s3.smartrosary_erase, false);
  assert.ok(s3.builds[0].parts.some(part => part.offset === 0x7f0000));
  selection = new Error('intentionsTooLarge');
  elements.intentions.listeners.change();
  assert.equal(button.manifest, '');
  assert.equal(elements.usbInstallActivate.disabled, true);
  selection = null;
  elements.intentions.listeners.change();
  assert.equal(elements.usbInstallActivate.disabled, false);
  const empty = JSON.parse(await blobs.get(button.manifest).text());
  assert.ok(empty.builds[0].parts.every(part => !part.path.startsWith('blob:')));
});

test('BLE appends the combined bundle and never falls back to partition replacement', async () => {
  const source = html.slice(html.indexOf('      async function startIntentionsBluetooth('),
    html.indexOf('      async function startLanguageBluetooth('));
  const bundle = catalogApi.buildSelection(catalog, ['single', 'package']);
  let fallback = false, consent = false;
  const calls = [];
  const sandbox = vm.createContext({ loadIntentionsCatalog: async () => catalog,
    selectedIntentionsBundle: () => bundle, SERVICE_UUID: 'service', INFO_INTENT_ENTRY_UUID: 'record',
    INTENTS_CHAR_UUID: 'legacy', t: key => key, window: { confirm: () => consent },
    connectBLE: async () => ({ usedFallback: fallback, service: 'connected' }),
    sendNVS: async (...args) => calls.push(['nvs', ...args]),
    sendIntentionsModel: async (...args) => calls.push(['records', ...args]) });
  vm.runInContext(source, sandbox);
  await sandbox.startIntentionsBluetooth();
  assert.equal(calls[0][0], 'records');
  assert.deepEqual(plain(calls[0][1]), plain(bundle.model));
  fallback = true;
  await assert.rejects(sandbox.startIntentionsBluetooth(), /intentionsPreserve/);
  consent = true;
  await assert.rejects(sandbox.startIntentionsBluetooth(), /intentionsPreserve/);
  assert.equal(calls.length, 1);
});

test('every prayer language is independently installable on USB', async () => {
  const { readFileSync } = await import('node:fs');
  const get = name => readFileSync(new URL('../dist/'+name, import.meta.url));
  const select = get('index.html').toString().split('<select id="language">')[1].split('</select>')[0];
  const items = JSON.parse(get('intentions/manifest.json')).items;
  for (const lang of ['en','de','pl','fr','it','la','pt','es']) {
    assert.ok(select.includes('value="'+lang+'"'), lang);
    assert.ok(get('lang/nvs-lang-'+lang+'.bin').length);
    const id = 'duchowa-adopcja' + (lang === 'pl' ? '' : '-'+lang);
    const entry = items.find(row => row.id === id);
    assert.equal(entry.count, 1);
    assert.equal(get(entry.path).length, 20480);
  }
});

test('runtime language catalog prefers new remote presets and falls back on invalid metadata', async () => {
  const calls = [];
  const scope = vm.createContext({window:{}, AbortSignal, fetch:async url=>{
    calls.push(url);
    return {ok:true,json:async()=>({items:[{...catalog.items[0],language:calls.length===2?'':calls.length===1?'nl':'pl'}]})};
  }});
  vm.runInContext(readFileSync(new URL('intentions-catalog.js',root),'utf8'),scope);
  const api=scope.window.IntentionsCatalog;
  assert.equal((await api.load()).items[0].language,'nl');
  assert.equal((await api.load()).items[0].language,'pl');
  assert.deepEqual(calls,[api.url,api.url,api.fallback]);
});

test('after identification use only the correct layout and reject altered wording',()=>{
 const source={items:[item('x',[{title:'T',desc:'jeden dwa trzy'}])]};
 const layouts=source.items[0].layouts={portrait:['jeden\ndwa trzy'],landscape:['jeden dwa\ntrzy']};
 for(const id of ['portrait','landscape','older']){
   const {data}=catalogApi.buildSelection(source,['x'],id);
   assert.equal(nvs.parseIntentions(data).descs[0],layouts[id]?.[0]??'jeden dwa trzy');
 }
 layouts.portrait=['oops'];
 assert.throws(()=>catalogApi.buildSelection(source,['x'],'portrait'),/intentionsCatalogError/);
});

test('USB reinstallation keeps positions, skips identical texts and appends only new entries', () => {
  const installed = catalogApi.buildSelection(catalog, ['package']).data;
  const mixed = catalogApi.buildSelection(catalog,['single','package']).data;
  const next = nvs.mergeInstalled(installed,mixed);
  const updated = nvs.parseIntentions(nvs.mergeInstalled(next,mixed));
  assert.deepEqual(plain(updated.titles),['January','February','Życie']);
  assert.deepEqual(plain(updated.descs),['Peace','Hope','Módlmy się za rodzinę.\nMiłość 🕊️']);
  const blank=new Uint8Array(20480).fill(255);
  assert.deepEqual(nvs.parseIntentions(nvs.mergeInstalled(blank,installed)),nvs.parseIntentions(installed));
  const corrupt = installed.slice();
  corrupt[70]^=1;
  assert.throws(()=>nvs.mergeInstalled(corrupt,mixed));
  const titles = Array.from({length:32},(_,i)=>'Personal '+i);
  const full = nvs.buildIntentionsBin({numIntentions:32,titles,descs:titles,iS:titles.join('\n')});
  assert.throws(()=>nvs.mergeInstalled(full,mixed));
  assert.deepEqual(plain(nvs.parseIntentions(full).titles),titles);
});

test('USB reads the installed intentions partition and verifies it before merging on C3 and S3',async()=>{
  const {keepScheduledIntentions}=await import('../vendor/esp-web-tools/smartrosary-usb.js');
  const previous = catalogApi.buildSelection(catalog,['package']).data;
  const addition = catalogApi.buildSelection(catalog,['single']).data;
  globalThis.IntentionsNVS=nvs;
  try {
    for(const [chip,address,md5] of [['ESP32-C3',0x2f0000,'813d1dd8ae40c45ab7060a4c3d976e2e'],['ESP32-S3',0x7f0000,'efb4c3be33fe833c4621b7b75faae412']]){
      const loader={chip:{CHIP_NAME:chip},IS_STUB:true,flashMd5sum:async a=>a===0x8000?md5:'checksum',
        async readFlash(a,n){assert.deepEqual([a,n],[address,20480]);return previous;},
        transport:{async *read(){yield new Uint8Array(16);}},toHex:()=> 'checksum'};
      const files=[{address,data:String.fromCharCode(...addition)}];
      await keepScheduledIntentions(loader,files);
      const result=nvs.parseIntentions(Uint8Array.from(files[0].data,c=>c.charCodeAt(0)));
      assert.deepEqual(plain(result.titles),['January','February','Życie']);
      const before=files[0].data;
      loader.toHex=()=> 'incomplete';
      await assert.rejects(keepScheduledIntentions(loader,files));
      assert.equal(files[0].data,before);
    }
  }finally{delete globalThis.IntentionsNVS;}
});

test('opt-in calendar months keep offsets across singles and packages',()=>{
  const mixed=plain(catalog);
  mixed.items[1].months=['2027-01','2027-02'];
  const ids=['package','single'];
  assert.deepEqual(plain(catalogApi.buildSelection(mixed,ids,null,['package']).months),[null,'2027-01','2027-02']);
  assert.deepEqual(plain(catalogApi.buildSelection(mixed,ids).months),[null,null,null]);
  for (const months of [['2027-01'],['2027-01','2027-01'],['2027-13','2027-01']]){
    mixed.items[1].months=months;
    assert.throws(()=>catalogApi.validateCatalog(mixed));
  }
});
