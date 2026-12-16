import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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

test('wallpaper preview is isolated from Bluetooth transfers',()=>{
  assert.doesNotMatch(js,/connectBLE|writeGatt|wallpaperBle|previewBle|0x23/);
  assert.match(js,/load\(hardware.value, usb.value\)/);
});
