import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {packAudio} = createRequire(import.meta.url)('../sound-picker.js');
const read = path => readFileSync(new URL('../dist/'+path,import.meta.url));
const catalog = JSON.parse(read('audio/manifest.json'));

test('all voices allow selecting a custom subset within the original audio partition', async () => {
  assert.deepEqual(catalog.preselected,[0,1,2]);
  assert.equal(catalog.themes.length,12);
  for (const voice of catalog.items) {
    const bytes = read(voice.path);
    let remaining = voice.themeBlocks;
    const ids = [];
    for (const t of [...catalog.themes].reverse()) {
      if (ids.length === 3) break;
      if (remaining < t.blocks) continue;
      ids.push(t.id);
      remaining -= t.blocks;
    }
    const result = await packAudio(bytes, voice, catalog, ids, read);
    assert.equal(result.length, 0x134000);
    assert.equal(ids.length,3);
    const extra = catalog.themes.find(t=>!ids.includes(t.id));
    if (extra) await assert.rejects(packAudio(bytes,voice,catalog,[...ids,extra.id],read), /capacity/);
  }
});

test('rejects empty or repeated selections and corrupt voice and tone inputs',async()=>{
  const voice = catalog.items[0];
  const bytes = read(voice.path);
  for (const ids of [[],[1,1],[32]]) await assert.rejects(packAudio(bytes,voice,catalog,ids,read),/capacity/);
  await assert.rejects(packAudio(bytes,voice,catalog,[5],p=>p.endsWith('.wasm')?read(p):new Uint8Array(2)),/checksum/);
  bytes[10]^=1;
  await assert.rejects(packAudio(bytes,voice,catalog,[2],read),/checksum/);
});

test('firmware changes are closed by default',()=>{
  const html=read('index.html').toString();
  assert.match(html,/<details class="uploadBox" id="changelogBox">\s*<summary id="changelogTitle">/);
});

test('each selectable sound theme includes a browser preview', () => {
  for (const theme of catalog.themes) {
    const wav=read(theme.preview);
    assert.equal(wav.toString('ascii',0,4),'RIFF');
    assert.equal(wav.toString('ascii',8,12),'WAVE');
    assert.ok(wav.length>44);
  }
});
