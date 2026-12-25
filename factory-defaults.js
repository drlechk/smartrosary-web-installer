// USB factory initialization. Never accept addresses, NVS types, or arbitrary
// preference names from a profile. nvsprefs also contains live statistics.
const boards = {
  'esp32-01': {address:0x5fa000, rotations:[0,1,2,3]},
  'esp32-c3-01': {address:0x2fa000, rotations:[0,1,2,3], haptic:true},
  'esp32-s3-touch-amoled-1-75': {address:0x7fa000, rotations:[0,1,2,3,4], audio:true},
  'esp32-s3-touch-amoled-1-8-portrait': {address:0x7fa000, rotations:[0,2,4], audio:true, rect:true},
  'esp32-s3-touch-amoled-1-8-landscape': {address:0x7fa000, rotations:[1,3,4], audio:true, rect:true},
};

const bool = v => typeof v === 'boolean';
const percent = v => Number.isInteger(v) && v >= 0 && v <= 100;
const common = {
  'disp-bright':percent, 'wall-bright':percent,
  'a-shut':v=>[-1,60,180,300,600].includes(v),
  'm-preset-en':bool, 'm-autosave-en':bool, 'm-intro-en':bool,
  'i-en':bool, 'i-auto':bool, wpAuto:bool,
};
const audio = {
  'audio-en':bool, 'audio-mute':bool, 'audio-auto':bool, 'audio-pingpong':bool,
  'audio-vol':percent, 'afeed-vol':percent,
  'afeed-theme':v=>Number.isInteger(v) && v >= 0 && v < 12,
};

function check(ok, field) {
  if (!ok) throw new Error('Invalid factory defaults: ' + field);
}

function entries(obj, name) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj), name);
  return Object.entries(obj);
}

export const models = Object.keys(boards);

export function preferences(config, device) {
  check(Object.hasOwn(boards, device), 'device');
  const board = boards[device];
  const sections = ['schema','common','amoled','rectangular','models'];
  for (const [k] of entries(config, 'root')) check(sections.includes(k), k);
  check(config.schema === 1, 'schema');
  for (const [k] of entries(config.models, 'models')) check(Object.hasOwn(boards,k), k);

  const rules = {...common, 'disp-rot':v=>board.rotations.includes(v)};
  const result = {};
  function apply(name, values) {
    for (const [k,v] of entries(values, name)) {
      check(Object.hasOwn(rules,k) && rules[k](v), name + '.' + k);
      result[k] = v;
    }
  }
  apply('common',config.common);
  if (board.audio) {
    Object.assign(rules, audio);
    apply('amoled',config.amoled);
  }
  if (board.rect) {
    rules['usb-off'] = bool;
    rules['wifi-idle'] = v => Number.isInteger(v) && v >= 10 && v <= 3600;
    apply('rectangular',config.rectangular);
  }
  if (board.haptic) rules['haptic-en'] = bool;
  apply(device, config.models[device]);
  return result;
}

export function buildPreferences(config, device, Builder, months) {
  const values = preferences(config, device);
  const writer = new Builder({totalBytes:0x5000});
  const ns = writer.writeNamespace('prefs');
  for (const [key,value] of Object.entries(values)) {
    if (typeof value === 'boolean') writer.writeBool(ns,key,value);
    else writer.writeI32(ns,key,value);
  }
  if (months != null) {
    check(Array.isArray(months) && months.length <= 32,'months');
    if (months.some(Boolean)) writer.writeU8(ns,'i-cnt',months.length);
    months.forEach((value,i) => {
      if (value === null) return;
      check(typeof value === 'string' && /^20[2-9][0-9]-(0[1-9]|1[0-2])$/.test(value),'month');
      const [y,m] = value.split('-').map(Number);
      const key = 'i'+String(i).padStart(2,'0');
      writer.writeI32(ns,key+'s',Date.UTC(y,m-1,1)/1000,true);
      writer.writeI32(ns,key+'e',Date.UTC(y,m,1)/1000-1,true);
    });
  }
  return writer.finalize({seal:true});
}

// Inspect the table that will actually be flashed, not the table on the
// connected device, which may still contain the manufacturer's layout.
export function checkLayout(device, table) {
  check(Object.hasOwn(boards,device) && typeof table === 'string', 'partition table');
  const view = new DataView(Uint8Array.from(table,c=>c.charCodeAt(0)).buffer);
  const address = boards[device].address;
  let found = false;
  for (let i=0; i+32<=table.length && view.getUint16(i,true)===0x50aa; i+=32) {
    const start = view.getUint32(i+4,true);
    const size = view.getUint32(i+8,true);
    if (table.slice(i+12,i+28).split('\0')[0]==='nvsprefs') {
      check(!found && view.getUint8(i+2)===1 && view.getUint8(i+3)===2 &&
        start===address && size===0x5000 && view.getUint32(i+28,true)===0,'nvsprefs');
      found = true;
    } else {
      check(start+size<=address || start>=address+0x5000,'partition overlap');
    }
  }
  check(found,'missing nvsprefs');
  return address;
}

// Called after consent and download, before eraseFlash. Keep full installs
// without erase, component writes and BLE updates clear of this partition.
export async function factoryPart(manifest, erase, files) {
  if (erase !== true || manifest.smartrosary_erase !== true ||
      manifest.smartrosary_partial !== false) return null;
  const device = manifest.smartrosary_device;
  const address = checkLayout(device,files.find(f=>f.address===0x8000)?.data);
  check(files.every(f=>f.address+f.data.length<=address || f.address>=address+0x5000),'write overlap');
  const response = await fetch(new URL('./factory-defaults.json',import.meta.url),{cache:'no-cache'});
  check(response.ok,'download');
  const image = buildPreferences(await response.json(),device,window.SmartRosaryNvsBuilder,manifest.smartrosary_months);
  return {address,data:String.fromCharCode(...image)};
}
