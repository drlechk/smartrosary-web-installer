// SmartRosary partial USB updates. Refuse an unknown layout before any write.
// The checksums cover the 0xc00-byte partition tables at 0x8000, not user data.
const layouts = {
  'ESP32-C3': {
    table: '813d1dd8ae40c45ab7060a4c3d976e2e',
    app1: 0x180000,
    sizes: { 0x2f0000: 0x5000, 0x2f5000: 0x5000, 0x323000: 0xdd000 },
    chip: 5,
  },
  'ESP32-S3': {
    table: 'efb4c3be33fe833c4621b7b75faae412',
    app1: 0x400000,
    sizes: { 0x7f0000: 0x5000, 0x7f5000: 0x5000, 0x83f000: 0x500000, 0xd3f000: 0x134000 },
    chip: 9,
  },
};

function requireValid(condition) {
  if (!condition) throw new Error('Invalid USB update');
}

// ESP-IDF bootloader_common_ota_select_crc uses esp_rom_crc32_le(UINT32_MAX, seq, 4).
function sequenceCrc(seq) {
  let crc = seq;
  for (let bit = 0; bit < 32; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  return ~crc >>> 0;
}

async function readVerified(loader,address,length) {
  const bytes = await loader.readFlash(address,length);
  requireValid(bytes.byteLength === length);
  // This pinned esptool-js returns the bytes before consuming the stub's final MD5 frame.
  const { value: digest } = await loader.transport.read(loader.FLASH_READ_TIMEOUT).next();
  requireValid(digest?.length === 16 && loader.toHex(digest) === await loader.flashMd5sum(address,length));
  return bytes;
}

export async function keepScheduledIntentions(loader, files) {
  const layout = layouts[loader.chip.CHIP_NAME];
  requireValid(layout);
  const address = layout.chip === 5 ? 0x2f0000 : 0x7f0000;
  const file = files.find(item=>item.address===address);
  if (!file) return;
  requireValid(loader.IS_STUB && file.data.length===0x5000 &&
    await loader.flashMd5sum(0x8000,0xc00)===layout.table);
  const original = await readVerified(loader,address,0x5000);
  const selected = Uint8Array.from(file.data,c=>c.charCodeAt(0));
  const merged = globalThis.IntentionsNVS.mergeInstalled(original,selected);
  requireValid(merged.length===file.data.length);
  file.data=String.fromCharCode(...merged);
}

async function selectedSlot(loader) {
  const bytes = await readVerified(loader,0xe000,0x2000);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let latest = 0;
  for (const base of [0, 4096]) {
    const seq = view.getUint32(base, true);
    const state = view.getUint32(base + 24, true);
    if (seq === 0xffffffff || state === 3 || state === 4) continue;
    // The factory boot_app0 image has a zero placeholder in the second sector.
    if (!seq && view.getUint32(base + 28, true) === 0xffffffff) continue;
    requireValid(seq > 0 && sequenceCrc(seq) === view.getUint32(base + 28, true));
    latest = Math.max(latest, seq);
  }
  requireValid(latest > 0);
  return (latest - 1) % 2;
}

export async function prepareUsbUpdate(loader, files, erase) {
  const layout = layouts[loader.chip.CHIP_NAME];
  requireValid(layout && !erase && files.length > 0 && loader.IS_STUB);
  requireValid(await loader.flashMd5sum(0x8000, 0xc00) === layout.table);
  const seen = new Set();
  for (const { address, data } of files) {
    requireValid(!seen.has(address));
    seen.add(address);
    if (address !== 0x10000) {
      // Only whole data partitions are accepted. NVS preferences and history are excluded.
      requireValid(data.length === layout.sizes[address]);
      continue;
    }
    requireValid(data.length >= 56 && data.length <= layout.app1 - 0x10000);
    const bytes = Uint8Array.from(data, c => c.charCodeAt(0));
    requireValid(bytes[0] === 0xe9 && bytes[12] === layout.chip && bytes[13] === 0 && bytes[23] === 1);
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes.subarray(0, -32)));
    requireValid(digest.every((v, i) => v === bytes[bytes.length - 32 + i]));
  }
  // Update the bootloader-selected application in place. Never reset OTA metadata.
  const app = files.find(file => file.address === 0x10000);
  if (app && await selectedSlot(loader) === 1) app.address = layout.app1;
}

// Fixed ranges only. The ESP stub computes these digests on the device.
// Waveshare ESP32-S3-Touch-AMOLED-1.8 @ 01fd3200370a4417b257e8a4c185a04ef931342a
// firmware/*V2-FactoryOnly-260915.bin and *_FactoryOnly_20261118.bin.
// A different table alone is never evidence of a new device.
const emptyMiB = '2fdd6851b32ae931637d4845c037b550';
const factoryApp = [
  'a4293739996d7ea6aa53dbf2efed63b2', '9914d5dddedc260cdcc4a5e37a44e1b8',
  'aa733c2ada4c029323d29d9f14b6c470', '67f2460fd63c09b138fc16fd09b22749',
  '5ee836dd9ade7a59b54f5a5593323665', '19d8ea6f11c07854e004fdc0471aa0e4',
  emptyMiB, emptyMiB,
];

export async function firstInstallation(loader, model) {
  const chip = loader.chip.CHIP_NAME;
  if (!loader.IS_STUB || !layouts[chip]) return false;
  const table = await loader.flashMd5sum(0x8000, 0xc00);
  const blank = table === '988a096f6bee866b744ec2be0247ba9e';
  if (!blank) {
    if (chip !== 'ESP32-S3' || !/^esp32-s3-touch-amoled-1-8-(portrait|landscape)$/.test(model)
        || table !== '92845cfd0b334dcdcc86b57a455b03d0') return false;
    if (await loader.flashMd5sum(0, 0x8000) !== '3bd5c6b473e6abca8977ab22cb30d75c') return false;
  }
  const chunks = blank ? Array(chip === 'ESP32-C3' ? 4 : 16).fill(emptyMiB) : factoryApp;
  for (const [i, expected] of chunks.entries()) {
    if (await loader.flashMd5sum((i + (blank ? 0 : 2)) * 0x100000, 0x100000) !== expected) return false;
  }
  return true;
}
