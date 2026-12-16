import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
  const catalog=JSON.parse(readFileSync(new URL('dist/wallpaper/gallery/catalog.json',root)));
  for (const [dir,w,h] of models) {
    const key=w===h ? String(w) : w+'x'+h;
    for (const style of ['painted','graphic']) {
      const ids=['fatima','jezus','guadalupe','czestochowa','medjugorje'];
      if (dir) ids.push('joyful','luminous','sorrowful','glorious');
      for (const name of ids) {
        const id=name+(style==='graphic'?'-graphic':'');
        const item=catalog[key].find(entry=>entry.id===id);
        assert.equal(item.url,'wallpaper/gallery/'+key+'/'+id+'.png');
        const png=readFileSync(new URL('dist/'+item.url,root));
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

test('the offline USB gallery includes both styles for each mystery and enforces device limits',async()=>{
  const {packWallpapers}=await import('../wallpaper-fs.js').then(m=>m.default);
  const bytes=readFileSync(new URL('dist/vendor/littlefs/wallpaper.wasm',root));
  const catalog=JSON.parse(readFileSync(new URL('dist/wallpaper/gallery/catalog.json',root)));
  for(const [dir,w,h] of models){
    const items=catalog[w===h?w:w+'x'+h];
    assert(!items.some(item=>['uczniowie-misjonarze','zywyrozaniec'].includes(item.id)));
    const libya = Array.from({length:21},(_,n)=>'libya'+String(n+1).padStart(2,'0'));
    const martyrs = [...libya,'hamel','bashir','bhatti','leonella','ganni','santoro'];
    for(const id of martyrs) for(const suffix of ['', '-graphic']) {
      assert.equal(items.find(row=>row.id===id+suffix)?.category,'martyrs');
    }
    for(const id of [...martyrs,'stephen','lawrence','cecilia','acutis', 'jp2', 'faustina', 'bernadette', 'therese', 'bosco', 'pio', 'teresa', 'kolbe', 'kolbe41', 'joseph', 'peter', 'paul', 'magdalene', 'augustine', 'nicholas', 'benedict', 'francis', 'anthony', 'clare', 'catherine', 'avila', 'adalbert', 'jadwiga', 'stanislaus','joyful','luminous','sorrowful','glorious','neviges','lasalette','lourdes','gietrzwald']){
      for(const suffix of ['','-graphic']){
        const item=items.find(a=>a.id===id+suffix);
        const png=readFileSync(new URL('dist/'+item.url,root));
        assert.equal(png.readUInt32BE(16),w);
        assert.equal(png.readUInt32BE(20),h);
      }
    }
    for(const suffix of ['', '-graphic']){
      const jesus=items.filter(item=>item.category==='jesus' && item.id.endsWith('-graphic')===!!suffix);
      for(const id of ['sacred','blood','holyname','shepherd']) assert(jesus.some(item=>item.id===id+suffix));
      const saints=items.filter(item=>item.category==='saints' && item.id.endsWith('-graphic')===!!suffix);
      const blessed = new Map([
        ['chiara','Chiara Luce Badano'],
        ['popiel','Jerzy Popiełuszko'],
        ['sopocko','Michał Sopoćko']
      ]);
      for (const [id, name] of blessed) {
        const entry = saints.find(item=>item.id===id+suffix);
        assert.equal(entry.names.de,'Sel. '+name);
        assert.equal(entry.name,'Bl. '+name);
        assert.equal(entry.names.pl,(id==='chiara'?'bł. ':'bł. ks. ')+name);
      }
      for (const item of saints) {
        if (blessed.has(item.id.replace(/-graphic$/, ''))) continue;
        assert.ok(item.names.de.startsWith('Hl. ') && item.name.startsWith('St. '));
      }
      for(const id of ['frassati','aquinas','stein','jacinta','francisco','romero','peterrot','troncatti']) assert(saints.some(item=>item.id===id+suffix));
      for(const id of 'fatima guadalupe czestochowa medjugorje neviges gietrzwald lasalette lourdes aparecida lujan elcobre velankanni lavang manaoag kibeho algiers harissa knock montserrat lichen walsingham sydney zaragoza akita sheshan loreto pompeii syracuse mariazell einsiedeln altoet banneux beauraing pontmain paris lepuy rocamadour vilnius siluva mariabist zarvany levoca kalwaria nazareth carmel zeitoun yama kiwamir meryemana chiquin lajas copacabana cartago quebec champion'.split(' ')) assert(items.some(item=>item.category==='mary' && item.id===id+suffix));
    }
    const sites=items.filter(item=>item.category==='mary');
    for(const id of ['aparecida', 'lujan', 'elcobre', 'velankanni', 'lavang', 'manaoag', 'kibeho', 'algiers', 'harissa', 'knock', 'montserrat', 'lichen', 'walsingham', 'sydney', 'zaragoza']){
      const painted=sites.find(item=>item.id===id);
      assert.ok(painted?.name);
      assert.equal(sites.find(item=>item.id===id+'-graphic')?.name,painted.name);
      for(const item of sites.filter(entry=>entry.id===id||entry.id===id+'-graphic')){
        const png=readFileSync(new URL('dist/'+item.url,root));
        assert.equal(png.readUInt32BE(16),w);
        assert.equal(png.readUInt32BE(20),h);
      }
    }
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
