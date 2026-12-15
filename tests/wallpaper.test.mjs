import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { crc32 } from 'node:zlib';

const root=new URL('../',import.meta.url);
const js=readFileSync(new URL('wallpaper-packages.js',root),'utf8');
const models=[['',240,240],['s3/',466,466],['s3-amoled-1-8-portrait/',368,448],['s3-amoled-1-8-landscape/',448,368]];
function images(folder,style) {
  return ['01_fatima','02_jezus','03_guadalupe','04_czestochowa','05_medjugorje'].map(name=>
    readFileSync(new URL('dist/wallpaper/'+folder+style+'/'+name+'.bin',root)));
}

test('each hardware target exposes two distinct sets of five native images',()=>{
  for (const [dir,w,h] of models) {
    const painted=images(dir,'painted'), graphic=images(dir,'graphic');
    for (const item of [...painted,...graphic]) {
      assert.equal(item.length,4+w*h*2);
      assert.equal(item.readUInt32LE(),(h<<21)|(w<<10)|4);
    }
    for (let i=0;i<5;i++) assert(!graphic[i].equals(painted[i]));
  }
});

for (const failure of ['none','full','disconnect']) {
  test('Bluetooth wallpaper transfer: '+failure,async()=>{
    const device = new EventTarget();
    const status = Object.assign(new EventTarget(),{async startNotifications(){}});
    function notify(code) {
      status.value=new DataView(Uint8Array.of(code).buffer);
      status.dispatchEvent(new Event('characteristicvaluechanged'));
    }
    const items=images('','graphic').map(bytes=>({bytes,width:240,height:240}));
    let slot=0, offset=0;
    const ctrl={properties:{writeWithoutResponse:true}};
    const service={device,async getCharacteristic(id){return id.endsWith('1')?ctrl:status;}};
    async function write(to,frame) {
      assert.equal(to,ctrl);
      const data=Buffer.from(frame);
      if (frame[0]===0x23) {
        assert.equal(frame[1],++slot);
        assert.equal(data.readUInt32LE(6),items[slot-1].bytes.length);
        offset=0;
        notify(failure==='full'?0xf4:1);
        return;
      }
      assert.equal(frame[0],0x21);
      const payload=data.subarray(1,-4);
      assert.equal(data.readUInt32LE(data.length-4),crc32(payload));
      const image=items[slot-1].bytes;
      assert(image.subarray(offset,offset+payload.length).equals(payload));
      offset+=payload.length;
      if(failure==='disconnect') device.dispatchEvent(new Event('gattserverdisconnected'));
      else notify(offset===image.length?0:1);
    }
    const send=vm.runInNewContext(js.replace('WallpaperPackages.init();','WallpaperPackages.send;'),{
      document:{getElementById(){}},WALL_SERVICE:'f000', t:key=>key, setTimeout,clearTimeout,
      writeGattWithResponse:write,writeGattWithoutResponse:write,crc32,setProgress(){},
      le16:x=>[x,x>>>8],le32:x=>[x,x>>>8,x>>>16,x>>>24],
    });
    if(failure==='none') {
      await send(service,items);
      assert.equal(slot,5);
      assert.equal(offset,items[4].bytes.length);
    } else {
      await assert.rejects(send(service,items),failure==='full'?/wallpaperPackFull/:/wallpaperPackFailed/);
      assert.equal(slot,1);
    }
  });
}
