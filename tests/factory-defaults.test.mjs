import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { crc32 } from 'node:zlib';
import { models, preferences, buildPreferences, factoryPart } from '../factory-defaults.js';

const get = file => readFileSync(new URL('../'+file,import.meta.url));
const config = JSON.parse(get('factory-defaults.json'));
const window = {};
runInNewContext(get('intentions-nvs.js').toString(), {window,TextEncoder,TextDecoder,Uint8Array,DataView});
const Builder = window.SmartRosaryNvsBuilder;

function decode(image) {
  const b = Buffer.from(image);
  assert.equal(b.length, 20480);
  for (let i=0;i<0x4000;i+=4096) {
    assert.equal(b.readUInt32LE(i),0xfffffffc);
    assert.equal(b[i+8],0xfe);
    assert.equal(b.readUInt32LE(i+28),crc32(b.subarray(i+4,i+28),0xffffffff));
  }
  assert(b.subarray(0x4000).every(v=>v===255));
  const result = {};
  for (let i=0; i<126; i++) {
    const state = (b[32+(i>>2)] >> (2*(i%4))) & 3;
    if (state===3) break;
    assert.equal(state,2);
    const e = b.subarray(64+i*32,96+i*32);
    assert.equal(e.readUInt32LE(4),crc32(Buffer.concat([e.subarray(0,4),e.subarray(8)]),0xffffffff));
    const key = e.toString('ascii',8,24).split('\0')[0];
    if (!i) {
      assert.deepEqual([e[0],key,e[1],e[24]],[0,'prefs',1,1]);
      continue;
    }
    assert.equal(e[0],1);
    if(key==='i-cnt'){assert.equal(e[1],1);result[key]=e[24];continue;}
    if(/^i[0-9]{2}[se]$/.test(key)){assert.equal(e[1],4);result[key]=e.readUInt32LE(24);continue;}
    assert([1,0x14].includes(e[1]));
    if (e[1]===1) assert(e[24]<=1);
    result[key]=e[1]===1 ? !!e[24] : e.readInt32LE(24);
  }
  return result;
}

test('published JSON and NVS v2 profiles match the five firmware targets',()=>{
  assert.deepEqual(JSON.parse(get('dist/factory-defaults.json')),config);
  assert.deepEqual(Object.keys(config.models),models);
  for(const id of models) {
    const actual=decode(buildPreferences(config,id,Builder));
    assert.deepEqual(actual,preferences(config,id));
    assert.equal(actual['wall-bright'],70,id);
    assert.equal(actual['disp-bright'],50,id);
    assert.equal(Object.hasOwn(actual,'audio-en'),id.includes('s3'));
    assert.equal(actual['wifi-idle'],id.includes('1-8') ? 60 : undefined);
    assert.equal(Object.hasOwn(actual,'usb-off'),id.includes('1-8'));
    assert.equal(Object.hasOwn(actual,'haptic-en'),id==='esp32-c3-01');
  }
});

test('overrides keep zero and false, omitted settings fall back to firmware',()=>{
  const cfg=structuredClone(config);
  const portrait=models[3];
  cfg.rectangular['wall-bright']=61;
  cfg.models[portrait]={'wall-bright':0,'usb-off':false,'a-shut':180};
  delete cfg.common['m-intro-en'];
  const values=decode(buildPreferences(cfg,portrait,Builder));
  assert.equal(values['wall-bright'],0);
  assert.equal(values['usb-off'],false);
  assert.equal(values['a-shut'],180);
  assert(!Object.hasOwn(values,'m-intro-en'));
  assert.equal(preferences(cfg,models[4])['wall-bright'],61);
});

test('no arbitrary settings, identities, statistics, invalid values or unsupported options',()=>{
  for(const [id,key,value] of [
    [1,'wifi-idle',60],[3,'wifi-idle',9],[4,'wifi-idle',3601],[3,'wifi-idle',10.5],
    [1,'usb-off',true],[1,'audio-en',false],[1,'a-shut',0],[2,'disp-bright',101],
    [3,'wall-bright',-1],[3,'disp-rot',1],[4,'disp-rot',2],[3,'usb-off','false'],
    [3,'beadIndex',2],[3,'i-cnt',2],[3,'tokens',true],[4,'stats',10],[2,'afeed-theme',12],
  ]){
    const cfg=structuredClone(config);
    cfg.models[models[id]][key]=value;
    assert.throws(()=>buildPreferences(cfg,models[id],Builder));
  }
  assert.throws(()=>preferences({...config,schema:2},models[0]));
  assert.throws(()=>preferences(config,'unknown'));
});

test('only confirmed full erases generate prefs before the first write',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>Response.json(config));
  globalThis.window=window;
  t.after(()=>delete globalThis.window);
  for(const build of JSON.parse(get('manifest.json')).builds) {
    const path=build.parts.find(p=>p.offset===0x8000).path;
    const id=path.includes('landscape')?models[4]:path.includes('portrait')?models[3]:
      build.chipFamily==='ESP32-C3'?models[1]:models[2];
    const files=[{address:0x8000,data:get(path).toString('latin1')}];
    const manifest={smartrosary_device:id,smartrosary_partial:false,smartrosary_erase:true};
    const before=fetch.mock.callCount();
    assert.equal(await factoryPart(manifest,false,files),null);
    assert.equal(await factoryPart({...manifest,smartrosary_partial:true},true,files),null);
    assert.equal(await factoryPart({...manifest,smartrosary_erase:false},true,files),null);
    assert.equal(fetch.mock.callCount(),before);
    const part=await factoryPart(manifest,true,files);
    assert.equal(part.address,build.chipFamily==='ESP32-C3'?0x2fa000:0x7fa000);
    assert.deepEqual(decode(Buffer.from(part.data,'latin1')),preferences(config,id));
    await assert.rejects(factoryPart(manifest,true,[...files,part]));
    await assert.rejects(factoryPart(manifest,true,[]));
    const corrupt=get(path);
    corrupt[corrupt.indexOf('nvsprefs')-8]^=1;
    await assert.rejects(factoryPart(manifest,true,[{address:0x8000,data:corrupt.toString('latin1')}]));
    fetch.mock.mockImplementationOnce(async()=>new Response('',{status:404}));
    await assert.rejects(factoryPart(manifest,true,files));
  }
  const dialog=get('vendor/esp-web-tools/install-dialog-CQzvAv3p.js').toString();
  assert.match(dialog,/await factoryPart\(r, o, p\)[\s\S]*p\.push\(prefs\)[\s\S]*await d\.eraseFlash\(\)[\s\S]*await d\.writeFlash/);
});

test('factory setup writes only confirmed dates in the selected year on every model',()=>{
  for (const id of models) {
    const values=decode(buildPreferences(config,id,Builder,[null,'2028-02','2028-12']));
    assert.equal(values['i-cnt'],3);
    assert.equal(values.i00s,undefined);
    assert.equal(values.i01s,Date.UTC(2028,1,1)/1000);
    assert.equal(values.i01e,Date.UTC(2028,2,1)/1000-1);
    assert.equal(values.i02e,Date.UTC(2029,0,1)/1000-1);
    assert.throws(()=>buildPreferences(config,id,Builder,['2027-13']));
  }
});
