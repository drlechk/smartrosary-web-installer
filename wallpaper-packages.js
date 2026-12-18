// Show the gallery PNGs in full color. RGB565 is only needed for the device.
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

  const catalogKey = ([w,h]) => w === h ? String(w) : w+'x'+h;

  function load(model, style) {
    const [width] = sizes[model];
    const dir = 'wallpaper/gallery/'+catalogKey(sizes[model])+'/';
    return defaultsFor(width).map(name => {
      const id = name + (style === 'graphic' ? '-graphic' : '');
      return {id, url:dir+id+'.png'};
    });
  }

  async function decodeImage(item, width, height) {
    const image = new Image(width,height);
    // Custom images must remain readable by the RGB565 canvas encoder.
    image.crossOrigin = 'anonymous';
    image.referrerPolicy = 'no-referrer';
    image.src = item.url;
    await image.decode();
    if (image.naturalWidth !== width || image.naturalHeight !== height)
      throw Error(t('wallpaperPackFailed'));
    return image;
  }

  async function thumbnail(item, width, height) {
    const image = await decodeImage(item,width,height);
    const label = wallpaperGallery.describe(item).name;
    image.alt = image.title = label;
    if (width === height) image.className = 'round';
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label',label);
    button.className = 'wallpaper-thumb';
    button.append(image);
    button.addEventListener('click', () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'wallpaper-zoom';
      dialog.setAttribute('aria-label',label);
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = label + '  ×';
      dialog.append(image.cloneNode(),close);
      dialog.onclick = () => dialog.close();
      dialog.onclose = () => dialog.remove();
      document.body.append(dialog);
      dialog.showModal();
    });
    const cell = document.createElement('div');
    cell.className = 'wallpaper-cell';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'wallpaper-remove';
    remove.textContent = '×';
    remove.title = t('slotRemove') + ' · ' + label;
    remove.setAttribute('aria-label',remove.title);
    remove.onclick = () => removePicture(item.id);
    cell.append(button,remove);
    return cell;
  }

  const launch=byId('wallGallery');
  let active=null;
  let previousIds=[];
  function discardPackage(){
    if(active?.url)URL.revokeObjectURL(active.url);
    active=null;
    usb.querySelector('[value=custom]')?.remove();
  }
  window.usbWallpaperPackage=model=>active?.model===model ? active.url : null;
  async function get(url){
    const res=await fetch(url,{cache:'no-cache'});
    if(!res.ok)throw Error(t('wallpaperPackFailed'));
    return res;
  }
  async function encode(item,width,height){
    const image = await decodeImage(item,width,height);
    const canvas=document.createElement('canvas');
    canvas.width=width;
    canvas.height=height;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0);
    return wallpaperPixels(ctx.getImageData(0,0,width,height).data,width,height);
  }
  let removing = false;
  async function removePicture(id) {
    if (removing) return;
    const model = hardware.value;
    const items = active?.items ?? load(model,usb.value);
    const index = items.findIndex(item => item.id === id);
    if (index < 0) return;
    removing = true;
    strip.inert = true;
    launch.disabled = usb.disabled = true;
    document.dispatchEvent(new Event('wallpaper-packing'));
    try {
      await buildSelection(model,items.filter(item => item.id !== id));
      await strip.job;
    } catch {
      if (model === hardware.value) alert(t('wallpaperPackFailed'));
    } finally {
      removing = false;
      strip.inert = false;
      launch.disabled = usb.disabled = false;
      document.dispatchEvent(new Event('wallpaper-packing'));
      const slot = strip.children[index];
      (slot?.querySelector('.wallpaper-remove') ?? slot)?.focus({preventScroll:true});
    }
  }
  async function buildSelection(model,chosen){
    const [width,height]=sizes[model];
    const wasm=chosen.length && await (await get('vendor/littlefs/wallpaper.wasm')).arrayBuffer();
    const entries=[];
    for(const item of chosen){
      const stem=item.id.replace(/-graphic$/,'-g');
      const filename=stem+'.bin';
      entries.push({width,height,filename,bytes:await encode(item,width,height)});
    }
    const image=entries.length ? await packWallpapers(wasm,width,height,entries) : null;
    if(model!==hardware.value)throw Error('Hardware changed');
    discardPackage();
    const url=image ? URL.createObjectURL(new Blob([image],{type:'application/octet-stream'})) : null;
    active={model,url,items:chosen};
    previousIds=chosen.map(item=>item.id);
    usb.add(new Option(wallpaperGallery.labels()[17]+' · '+entries.length,'custom',false,true));
    usb.dispatchEvent(new Event('change'));
  }
  launch.onclick=async()=>{
    const model=hardware.value;
    const [width,height]=sizes[model];
    launch.disabled=true;
    try{
      const {items,categories}=await wallpaperGallery.loadCatalog(catalogKey(sizes[model]));
      if(model!==hardware.value)return;
      const available=new Set(items.map(item=>item.id));
      const ids=defaultsFor(width).filter(id=>available.has(id));
      const initial=(usb.value==='custom' ? previousIds
        : ids.map(id=>id+(usb.value==='graphic'?'-graphic':''))).filter(id=>available.has(id));
      wallpaperGallery.show({items,categories,round:width===height,slotAdd:t('slotAdd'),initial,defaults:ids,
        limit:width===240?5:10,apply:chosen=>buildSelection(model,chosen),error:t('wallpaperPackFailed')});
    }catch{if(model===hardware.value)alert(t('wallpaperGalleryFailed'))}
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
    const device = document.querySelector('.usb-device');
    device.dataset.shape=shape;
    device.toggleAttribute('data-amoled-round', w === 466);
    byId('usbBox').querySelector('.preset-intro').hidden = usb.value === 'custom';
    const img=document.querySelector('.usb-case img');
    const variant=usb.value==='graphic'?'-graphic':'';
    img.src='design/rosary-usb'+(shape==='portrait'?'':'-'+shape)+variant+'.webp';
    img.width=w;img.height=h;
    const items = usb.value === 'custom' ? active.items : load(hardware.value, usb.value);
    byId('wallpaperEmpty').hidden = items.length > 0;
    const job = Promise.all(items.map(item => thumbnail(item,w,h)));
    strip.replaceChildren();
    strip.setAttribute('aria-busy','true');
    strip.job = job;
    try {
      const buttons = await job;
      if (strip.job !== job) return;
      const capacity = w === 240 ? 5 : 10;
      while (buttons.length < capacity) {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'wallpaper-thumb empty-slot';
        slot.style.aspectRatio = w + '/' + h;
        slot.style.borderRadius = w === h ? '50%' : '15%';
        slot.textContent = '+';
        slot.title = t('slotAdd');
        slot.setAttribute('aria-label', slot.title + ' (' + (buttons.length+1) + '/' + capacity + ')');
        slot.onclick = () => launch.click();
        buttons.push(slot);
      }
      strip.replaceChildren(...buttons);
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
    if(active)usb.selectedOptions[0].textContent=wallpaperGallery.labels()[17]+' · '+active.items.length;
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
