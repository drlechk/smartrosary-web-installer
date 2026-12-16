// The USB previews use the exact LVGL files extracted from each filesystem.
(() => {
  const base = ['fatima','jezus','guadalupe','czestochowa','medjugorje'];
  const sizes = {
    'esp32-c3-01': [240,240],
    'esp32-s3-touch-amoled-1-75': [466,466],
    'esp32-s3-touch-amoled-1-8-portrait': [368,448],
    'esp32-s3-touch-amoled-1-8-landscape': [448,368],
  };
  const amoled = [...base, 'joyful', 'luminous', 'sorrowful', 'glorious'];
  const defaultsFor = width => width === 240 ? base : amoled;
  const byId = id => document.getElementById(id);
  const hardware = byId('firmwareHardware');
  const usb = byId('wallpaperUsb');
  const strip = byId('previewUsb');

  async function load(model, style) {
    const [width,height] = sizes[model];
    const part = FIRMWARE_TARGETS[model].parts.find(p => p.path.endsWith('/littlefs.bin'));
    const dir = part.path.slice(0, -'littlefs.bin'.length) + style + '/';
    return Promise.all(defaultsFor(width).map(async (id,i) => {
      const response = await fetch(dir+'0'+(i+1)+'_'+id+'.bin', {cache:'no-cache'});
      if (!response.ok) throw Error(t('wallpaperPackFailed'));
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length !== width*height*2+4 ||
          new DataView(bytes.buffer).getUint32(0,true) !== ((height<<21)|(width<<10)|4))
        throw Error(t('wallpaperPackFailed'));
      return {width,height,bytes,label:wallpaperGallery.describe({id}).name};
    }));
  }

  function thumbnail({width,height,bytes}, label) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label', label);
    canvas.title = label;
    if (width === height) canvas.className = 'round';
    const ctx = canvas.getContext('2d');
    const rgba = ctx.createImageData(width,height);
    for (let i=4,j=0; i<bytes.length; i+=2) {
      const color = bytes[i]<<8 | bytes[i+1];
      rgba.data[j++] = (color>>11)*255/31;
      rgba.data[j++] = ((color>>5)&63)*255/63;
      rgba.data[j++] = (color&31)*255/31;
      rgba.data[j++] = 255;
    }
    ctx.putImageData(rgba,0,0);
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label',label);
    button.className = 'wallpaper-thumb';
    button.append(canvas);
    button.addEventListener('click', () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'wallpaper-zoom';
      dialog.setAttribute('aria-label',label);
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = label + '  ×';
      const copy = canvas.cloneNode();
      copy.getContext('2d').drawImage(canvas,0,0);
      dialog.append(copy,close);
      dialog.onclick = () => dialog.close();
      dialog.onclose = () => dialog.remove();
      document.body.append(dialog);
      dialog.showModal();
    });
    return button;
  }

  const launch=byId('wallGallery');
  let active=null;
  let previousIds=[];
  function discardPackage(){
    if(active)URL.revokeObjectURL(active.url);
    active=null;
    usb.querySelector('[value=custom]')?.remove();
  }
  window.usbWallpaperPackage=model=>active?.model===model ? active.url : null;
  const catalogKey=([w,h])=>w===h?String(w):w+'x'+h;
  async function get(url){
    const res=await fetch(url,{cache:'no-cache'});
    if(!res.ok)throw Error(t('wallpaperPackFailed'));
    return res;
  }
  async function encode(item,width,height){
    const image=new Image();
    image.src=item.url;
    await image.decode();
    if(image.naturalWidth!==width||image.naturalHeight!==height)throw Error('Image size');
    const canvas=document.createElement('canvas');
    canvas.width=width;
    canvas.height=height;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0);
    return wallpaperPixels(ctx.getImageData(0,0,width,height).data,width,height);
  }
  async function buildSelection(model,chosen){
    const [width,height]=sizes[model];
    const wasm=await (await get('vendor/littlefs/wallpaper.wasm')).arrayBuffer();
    const entries=[];
    for(const item of chosen){
      const stem=item.id.replace(/-graphic$/,'-g');
      const filename=String(entries.length+1).padStart(2,'0')+'_'+stem+'.bin';
      entries.push({width,height,filename,bytes:await encode(item,width,height),
        label:wallpaperGallery.describe(item).name});
    }
    const image=await packWallpapers(wasm,width,height,entries);
    if(model!==hardware.value)throw Error('Hardware changed');
    discardPackage();
    const url=URL.createObjectURL(new Blob([image],{type:'application/octet-stream'}));
    active={model,url,entries};
    previousIds=chosen.map(item=>item.id);
    usb.add(new Option(wallpaperGallery.labels()[17]+' · '+entries.length,'custom',false,true));
    usb.dispatchEvent(new Event('change'));
  }
  launch.onclick=async()=>{
    const model=hardware.value;
    const [width,height]=sizes[model];
    launch.disabled=true;
    try{
      const [data,categories]=await Promise.all([
        get('wallpaper/gallery/catalog.json').then(response=>response.json()),
        wallpaperGallery.loadCategories()
      ]);
      if(model!==hardware.value)return;
      const items=data[catalogKey(sizes[model])];
      const ids=defaultsFor(width);
      const initial=usb.value==='custom' ? previousIds.filter(id=>items.some(item=>item.id===id))
        : ids.map(id=>id+(usb.value==='graphic'?'-graphic':''));
      wallpaperGallery.show({items,categories,round:width===height,initial,defaults:ids,
        limit:width===240?5:10,apply:chosen=>buildSelection(model,chosen),error:t('wallpaperPackFailed')});
    }catch{alert(t('wallpaperPackFailed'))}
    finally{launch.disabled=false}
  };
  hardware.addEventListener('change',()=>{
    previousIds=[];
    if(active){
      discardPackage();
      usb.value='painted';
      usb.dispatchEvent(new Event('change'));
    }
  });
  usb.addEventListener('change',event=>{
    if(usb.value!=='custom'){
      if(active)discardPackage();
      if(event.isTrusted)previousIds=[];
    }
  });

  async function preview() {
    const [w,h]=sizes[hardware.value];
    const shape=w===h?'round':w>h?'landscape':'portrait';
    document.querySelector('.usb-device').dataset.shape=shape;
    const img=document.querySelector('.usb-case img');
    const variant=usb.value==='graphic'?'-graphic':'';
    img.src='design/rosary-usb'+(shape==='portrait'?'':'-'+shape)+variant+'.webp';
    img.width=w;img.height=h;
    const job=usb.value==='custom'?Promise.resolve(active?.entries):load(hardware.value, usb.value);
    strip.replaceChildren();
    strip.setAttribute('aria-busy','true');
    strip.job = job;
    try {
      const items = await job;
      if (strip.job !== job) return;
      strip.replaceChildren(...items.map(item => thumbnail(item,item.label)));
    } catch {
      if (strip.job !== job) return;
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = t('wallpaperPackFailed');
      retry.onclick = preview;
      strip.replaceChildren(retry);
    } finally {
      if (strip.job === job) strip.setAttribute('aria-busy','false');
    }
  }

  function refresh() {
    launch.textContent=wallpaperGallery.labels()[0];
    if(active)usb.selectedOptions[0].textContent=wallpaperGallery.labels()[17]+' · '+active.entries.length;
    document.querySelectorAll('[data-wp]').forEach(el => el.textContent=t(el.dataset.wp));
    preview();
  }
  usb.value='painted';
  usb.dispatchEvent(new Event('change'));
  usb.addEventListener('change',preview);
  hardware.addEventListener('change',preview);
  document.addEventListener('wallpaper-locale',refresh);
  refresh();
})();
