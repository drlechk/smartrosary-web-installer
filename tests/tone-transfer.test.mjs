import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import tones from '../tone-transfer.js';
const catalog=JSON.parse(readFileSync('dist/audio/manifest.json'));
const list=catalog.themes.slice(0,3);
const load=path=>new Uint8Array(readFileSync('dist/'+path));
test('only validated themes, no voice dependency', async()=>{
  assert.equal(tones.crc32(new TextEncoder().encode('123456789')),0xcbf43926);
  for(const s of ['2.04','v2.05','3.00']) assert.equal(tones.supported(s),true);
  for(const s of ['','2.03','v1.84']) assert.equal(tones.supported(s),false);
  for(const s of [[],[list[0],list[0]],catalog.themes,[{...list[0],path:'voice.bin'}],[{...list[1],sha256:'bad'}]])
    await assert.rejects(tones.prepare(s,load));
  for (const t of catalog.themes) await tones.prepare([t],load);
});
for (const transport of ['usb','bluetooth']) test('ordered acknowledgements '+transport,async()=>{
  const prepared=await tones.prepare(list,load);
  const device=Object.assign(new EventTarget(),{transport}),status=new EventTarget();
  let bytes=0,commits=0,fail=0;
  const ctrl={async writeValueWithResponse(p){
    assert.equal(p[0],0x71);
    if(p[1]===0){assert.equal(p[2],3);bytes=0;}
    if(p[1]===1){
      assert.equal(new DataView(p.buffer).getUint32(2,true),bytes);
      assert.ok(p.length<=(transport==='usb'?486:166));
      bytes+=p.length-6;
    }
    if(p[1]===2) commits++;
    status.value=new DataView(Uint8Array.of(0x71,p[1],fail,0,0,0,0).buffer);
    status.value.setUint32(3,bytes,true);
    status.dispatchEvent(new Event('characteristicvaluechanged'));
  }};
  let pct=0;
  await tones.transmit({device,ctrl,status},prepared,n=>{pct=n;});
  assert.equal(bytes,prepared.files.reduce((n,f)=>n+f.length,0));
  assert.equal(pct,100);assert.equal(commits,1);
  fail=4;
  await assert.rejects(tones.transmit({device,ctrl,status},prepared,()=>{}),/toneFull/);
  assert.equal(commits,1);
});
test('the serial adapter exposes only the three required channels',async()=>{
  const {openUsbDevice}=await import('../vendor/dashboard-usb.js');
  let stream;
  const port={async open(){},async close(){},
    readable:new ReadableStream({start(s){stream=s;}}),
    writable:new WritableStream({write(b){
      const [,session,seq,id]=new TextDecoder().decode(b).split(' ');
      stream.enqueue(new TextEncoder().encode('@DB '+session+' '+seq+' '+id+' +\n'));
    }})};
  const dev=await openUsbDevice({OTA_SVC:'main',INFO_CTRL:'ctrl',STATUS:'status',INFO_SETTINGS:'settings'},port,1000);
  try{
    const svc=await dev.gatt.getPrimaryService('main');
    for(const id of ['ctrl','status','settings'])assert.ok(await svc.getCharacteristic(id));
    await assert.rejects(svc.getCharacteristic('voice'));
  }finally{await dev.gatt.disconnect();}
});

test('Bluetooth voice and separate sound selection have distinct controls', async()=>{
  const text=await (await import('node:fs/promises')).readFile('index.html','utf8');
  assert.doesNotMatch(text.slice(text.indexOf('id="otaAudioBox"'),text.indexOf('id="separateSounds"')),/data-tones/);
  const card=text.slice(text.indexOf('id="separateSounds"'),text.indexOf('id="otaIntsBox"'));
  assert.match(card,/toneChoose[\s\S]*uploadBtn" id="toneSend" disabled[\s\S]*toneDialog[\s\S]*toneApply/);
});

test('USB reuses the audio selection and keeps the firmware history free of package links',async()=>{
  const text=await (await import('node:fs/promises')).readFile('index.html','utf8');
  assert.match(text,/<details data-tones[^>]*>[\s\S]*?id="usbToneSend"[\s\S]*?<\/details>/);
  assert.doesNotMatch(text.slice(text.indexOf('id="changelogBox"'),text.indexOf('</details>',text.indexOf('id="changelogBox"'))),/href=|download/);
});
