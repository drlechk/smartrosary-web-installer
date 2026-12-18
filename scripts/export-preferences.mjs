// Offline export for a confirmed full erase only. Does not connect to a device.
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { buildPreferences, models } from '../factory-defaults.js';

const [id, output, source] = process.argv.slice(2);
if (!models.includes(id) || !output?.endsWith('.bin')) {
  throw Error('Usage: node scripts/export-preferences.mjs <model> <output.bin> [profile.json]\n' + models.join('\n'));
}
const window = {};
runInNewContext(readFileSync(new URL('../intentions-nvs.js', import.meta.url), 'utf8'),
  { window, TextEncoder, TextDecoder, Uint8Array, DataView });
const config = JSON.parse(readFileSync(source || new URL('../factory-defaults.json', import.meta.url)));
const bytes = buildPreferences(config, id, window.SmartRosaryNvsBuilder);
writeFileSync(output, bytes, {flag:'wx'});
console.log(id, bytes.length, 'bytes for nvsprefs. Only use after a full erase.');
