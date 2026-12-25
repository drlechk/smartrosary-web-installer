import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { buildPreferences } from '../factory-defaults.js';

// Metadata for the Android USB wizard. Offsets and flash size are never
// controlled by the download. Generate this after all packages are complete.
export function androidUsb(site, firmware, defaults, Builder, items) {
  const read = name => fs.readFileSync(path.join(site, name));
  const files = {};
  function add(name) {
    const bytes = read(name);
    files[name] = {size:bytes.length, sha256:createHash('sha256').update(bytes).digest('hex')};
  }
  const audio = JSON.parse(read('audio/manifest.json'));
  assert.deepEqual(audio.preselected, [0,1,2]);
  const voices = audio.items.map(({path,label,sha256,language}) => {
    add(path);
    assert.equal(files[path].sha256, sha256);
    return {path,label,language};
  });
  const preferences = {}, calendars = {};
  for (const orientation of ['portrait','landscape']) {
    const folder = 's3-amoled-1-8-' + orientation;
    const id = 'esp32-s3-touch-amoled-1-8-' + orientation;
    const build = firmware.builds.find(b=>b.parts.some(p=>p.path==='firmware/'+folder+'/firmware.bin'));
    assert.equal(build.chipFamily,'ESP32-S3');
    for (const part of build.parts) add(part.path);
    add('wallpaper/'+folder+'/graphic.bin');
    for (const item of items) add(item.profiles[id]);
    const images = months => audio.preselected.map(tone=>{
      const profile = {...defaults, amoled:{...defaults.amoled,'afeed-theme':tone}};
      return deflateSync(buildPreferences(profile, id, Builder, months)).toString('base64');
    });
    preferences[orientation] = images();
    for (const item of items) if (item.months) {
      const key = item.months.join(',');
      (calendars[key] ??= {})[orientation] ??= images(item.months);
    }
  }
  for (const code of ['de','en','es','fr','it','la','pl','pt']) add('lang/nvs-lang-'+code+'.bin');
  return {format:'smartrosary-usb-18-v1', version:firmware.version, voices, preferences, calendars,
    intentions:items.map(({label,filename,sourceUrl,months})=>({label,filename,sourceUrl,months})), files};
}
