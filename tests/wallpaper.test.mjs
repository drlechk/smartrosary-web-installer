import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { readFileSync, readdirSync } from 'node:fs';

const root=new URL('../',import.meta.url);
const js=readFileSync(new URL('wallpaper-packages.js',root),'utf8');
const models=[['',240,240],['s3/',466,466],['s3-amoled-1-8-portrait/',368,448],['s3-amoled-1-8-landscape/',448,368]];
function images(folder,style) {
  const names=['01_fatima','02_jezus','03_guadalupe','04_czestochowa','05_medjugorje'];
  if (folder) names.push('06_joyful','07_luminous','08_sorrowful','09_glorious');
  return names.map(name=>
    readFileSync(new URL('dist/wallpaper/'+folder+style+'/'+name+'.bin',root)));
}

test('each hardware target exposes two distinct sets of five or nine native images',()=>{
  for (const [dir,w,h] of models) {
    const painted=images(dir,'painted'), graphic=images(dir,'graphic');
    for (const item of [...painted,...graphic]) {
      assert.equal(item.length,4+w*h*2);
      assert.equal(item.readUInt32LE(),(h<<21)|(w<<10)|4);
    }
    assert.equal(painted.length,w===240?5:9);
    for (let i=0;i<painted.length;i++) assert(!graphic[i].equals(painted[i]));
  }
});

test('the preview strip and zoom use matching full-color gallery images for every preset',()=>{
  const gallery=new URL('dist/wallpaper/gallery/',root);
  assert.deepEqual(readdirSync(gallery).sort(),['240','368x448','448x368','466']);
  for (const [dir,w,h] of models) {
    const key=w===h ? String(w) : w+'x'+h;
    assert.equal(readdirSync(new URL(key+'/',gallery)).length,dir?18:10);
    for (const style of ['painted','graphic']) {
      const ids=['fatima','jezus','guadalupe','czestochowa','medjugorje'];
      if (dir) ids.push('joyful','luminous','sorrowful','glorious');
      for (const name of ids) {
        const id=name+(style==='graphic'?'-graphic':'');
        const png=readFileSync(new URL(key+'/'+id+'.png',gallery));
        assert.equal(png.readUInt32BE(16),w);
        assert.equal(png.readUInt32BE(20),h);
      }
    }
  }
  assert.match(js,/dialog.append\(image.cloneNode\(\),close\)/);
  assert.doesNotMatch(js,/putImageData|createImageData/);
});

test('wallpaper preview is isolated from Bluetooth transfers',()=>{
  assert.doesNotMatch(js,/connectBLE|writeGatt|wallpaperBle|previewBle|0x23/);
  assert.match(js,/load\(hardware.value, usb.value\)/);
});

test('custom gallery uses fresh repository data for the requested model only',async()=>{
  const base='https://raw.githubusercontent.com/drlechk/smartrosary-wallpaper/main/';
  const source=readFileSync(new URL('design/gallery.js',root),'utf8');
  const files={};
  const calls=[];
  const fetch=async(url,options)=>{
    calls.push(url);
    assert.equal(options.cache,'no-cache');
    return {ok:!!files[url],json:async()=>files[url]};
  };
  const gallery=runInNewContext(source+'\nwallpaperGallery',{URL,AbortSignal,fetch});
  assert.equal(calls.length,0);
  await assert.rejects(gallery.loadCatalog('240'),/unavailable/);
  const manifest=files[base+'manifest.json']={};
  files[base+'categories.json']={version:1,categories:[{id:'newgroup',names:{en:'New'}}]};
  for(const [,w,h] of models){
    const size=w===h?String(w):w+'x'+h;
    const url='img-'+size+'-png/graphic/new.png?v=123';
    const row={id:'new-graphic',category:'newgroup',label:'New',url};
    manifest[size]=[row,row,{...row,id:'outside',url:'https://example.org/a.png'},
      {...row,id:'bad',url:'img-'+size+'-png/../a.png'}, {...row,id:'../unsafe'}];
    const {items,categories}=await gallery.loadCatalog(size);
    assert.equal(categories[0].id,'newgroup');
    assert.equal(items.length,1);
    assert.equal(items[0].url,base+url);
    assert.equal(items[0].id,row.id);
  }
  assert.deepEqual([...new Set(calls)],[base+'manifest.json',base+'categories.json']);
  files[base+'categories.json']={version:2};
  await assert.rejects(gallery.loadCatalog('240'),/Empty/);
  assert.match(js,/image.crossOrigin = 'anonymous'/);
});

test('custom USB packages enforce device limits',async()=>{
  const {packWallpapers}=await import('../wallpaper-fs.js').then(m=>m.default);
  const bytes=readFileSync(new URL('dist/vendor/littlefs/wallpaper.wasm',root));
  for(const [dir,w,h] of models){
    const data=[...images(dir,'painted'),...images(dir,'graphic')];
    const files=data.slice(0,w===240?5:10).map((bytes,i)=>({filename:i+'_test.bin',bytes}));
    const image=await packWallpapers(bytes,w,h,files);
    assert.equal(image.length,w===240?0xdd000:0x500000);
    assert.equal(Buffer.from(image).toString('ascii',8,16),'littlefs');
    await assert.rejects(packWallpapers(bytes,w,h,[...files,files[0]]),/count/);
    await assert.rejects(packWallpapers(bytes,w,h,[]),/count/);
    await assert.rejects(packWallpapers(bytes,w,h,[files[0],files[0]]),/write/);
  }
});

test('quick removal rebuilds a compact, unnumbered selection and blocks an empty write',async()=>{
  const start=js.indexOf('  let removing');
  const end=js.indexOf('  launch.onclick',start);
  const items=['fatima','jezus','joyful-graphic'].map(id=>({id}));
  const files=[];
  const usb={add(){},dispatchEvent(){}};
  const context={
    hardware:{value:'device'},sizes:{device:[368,448]},usb,launch:{},strip:{children:[]},
    active:null,previousIds:[],load:()=>items,document:{dispatchEvent(){}},Event,Option:class {},
    get:async()=>({arrayBuffer(){}}),encode:async()=>null,discardPackage(){},
    wallpaperGallery:{labels:()=>[]},URL:{createObjectURL:()=>'blob:custom'},Blob,
    packWallpapers:async(_wasm,_w,_h,entries)=>{files.push(entries.map(e=>e.filename).join(','));return new Uint8Array(1)}
  };
  const remove=runInNewContext(js.slice(start,end)+'\nremovePicture',context);
  await remove('jezus');
  assert.equal(context.active.items.map(i=>i.id).join(','),'fatima,joyful-graphic');
  await remove('fatima');
  await remove('joyful-graphic');
  assert.deepEqual(files,['fatima.bin,joyful-g.bin','joyful-g.bin']);
  assert.equal(context.active.url,null);
  assert.equal(usb.disabled,false);
});
