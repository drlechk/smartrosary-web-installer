// The site build extracts these five LVGL files from each USB filesystem.
// Use the same bytes for preview and BLE, including the device's byte order.
const WallpaperPackages = (() => {
  const ids = ['fatima','jezus','guadalupe','czestochowa','medjugorje'];
  const sizes = {
    'esp32-c3-01': [240,240],
    'esp32-s3-touch-amoled-1-75': [466,466],
    'esp32-s3-touch-amoled-1-8-portrait': [368,448],
    'esp32-s3-touch-amoled-1-8-landscape': [448,368],
  };
  const names = () => ['Fátima', t('divineMercyImage'), 'Guadalupe', 'Częstochowa', 'Medjugorje'];
  const byId = id => document.getElementById(id);
  const hardware = byId('firmwareHardware');
  const ble = byId('wallpaperBle');
  const usb = byId('wallpaperUsb');
  const button = byId('uploadWallpaperBtn');
  const jobs = new Map();
  let detected, busy = false;

  async function load(model, style) {
    const [width,height] = sizes[model];
    const part = FIRMWARE_TARGETS[model].parts.find(p => p.path.endsWith('/littlefs.bin'));
    const dir = part.path.slice(0, -'littlefs.bin'.length) + style + '/';
    return Promise.all(ids.map(async (id,i) => {
      const response = await fetch(dir+'0'+(i+1)+'_'+id+'.bin', {cache:'no-cache'});
      if (!response.ok) throw Error(t('wallpaperPackFailed'));
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length !== width*height*2+4 ||
          new DataView(bytes.buffer).getUint32(0,true) !== ((height<<21)|(width<<10)|4))
        throw Error(t('wallpaperPackFailed'));
      return {width,height,bytes};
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

  function render(select) {
    const model = select === ble && detected || hardware.value;
    const style = select.value;
    const key = model + '/' + style;
    if (jobs.get(key)) return jobs.get(key);
    const job = load(model,style).catch(error => { jobs.delete(key); throw error; });
    jobs.set(key,job);
    // Drop packages left behind by a hardware or style change.
    for (const other of jobs.keys()) {
      if (![key,byId('previewUsb').dataset.key,byId('previewBle').dataset.key].includes(other))
        jobs.delete(other);
    }
    return job;
  }

  async function preview(select) {
    const strip = byId(select === ble ? 'previewBle' : 'previewUsb');
    if (select === usb) document.querySelector('.usb-case img').src =
      usb.value === 'graphic' ? 'design/rosary-usb-graphic.webp' : 'design/rosary-usb.webp';
    const job = render(select);
    strip.dataset.key = (select === ble && detected || hardware.value)+'/'+select.value;
    strip.replaceChildren();
    strip.setAttribute('aria-busy','true');
    strip.job = job;
    try {
      const items = await job;
      if (strip.job !== job) return;
      strip.replaceChildren(...items.map((item,i) => thumbnail(item,names()[i])));
    } catch {
      if (strip.job !== job) return;
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = t('wallpaperPackFailed');
      retry.onclick = () => preview(select);
      strip.replaceChildren(retry);
    } finally {
      if (strip.job === job) strip.setAttribute('aria-busy','false');
    }
  }

  // Each image has its own credit window and final acknowledgement. There
  // is no WRITE_DONE here: the firmware commits at the declared length.
  async function send(service, items) {
    const ctrl = await service.getCharacteristic(WALL_SERVICE.slice(0,-1)+'1');
    const status = await service.getCharacteristic(WALL_SERVICE.slice(0,-1)+'4');
    let credits=0, complete=false, error, wake, finalBlock=false;
    const notify = e => {
      const data = e.target.value;
      const code = data.getUint8(0);
      if (code === 1) credits = Math.min(8,credits+((data.byteLength>=5 && data.getUint32(1,true)) || 1));
      else if (code === 0 && finalBlock) complete=true;
      else if (code >= 128) error = Error(t(code===0xf4 ? 'wallpaperPackFull' : 'wallpaperPackFailed'));
      wake?.();
    };
    const disconnected = () => { error=Error(t('wallpaperPackFailed')); wake?.(); };
    const wait = async condition => {
      const deadline = Date.now()+30000;
      while (!condition()) {
        if (error) throw error;
        if (Date.now() >= deadline) throw Error(t('wallpaperPackFailed'));
        await new Promise(resolve => {
          const timer = setTimeout(resolve,deadline-Date.now());
          wake = () => { clearTimeout(timer); resolve(); };
        });
        wake = null;
      }
      if (error) throw error;
    };
    const peer = service.device;
    peer.addEventListener('gattserverdisconnected',disconnected);
    status.addEventListener('characteristicvaluechanged',notify);
    try {
      await status.startNotifications();
      for (const [index,{width,height,bytes}] of items.entries()) {
        credits=0; complete=false; finalBlock=false;
        await writeGattWithResponse(ctrl,Uint8Array.of(0x23,index+1,...le16(width),...le16(height),...le32(bytes.length)));
        for (let pos=0;pos<bytes.length;pos+=160) {
          await wait(() => credits>0);
          credits--;
          const chunk=bytes.subarray(pos,pos+160);
          finalBlock=pos+chunk.length===bytes.length;
          const frame=Uint8Array.of(0x21,...chunk,...le32(crc32(chunk)));
          if (ctrl.properties.writeWithoutResponse) await writeGattWithoutResponse(ctrl,frame);
          else await writeGattWithResponse(ctrl,frame);
          setProgress(index*bytes.length+pos+chunk.length,items.length*bytes.length);
        }
        await wait(() => complete);
      }
    } finally {
      peer.removeEventListener('gattserverdisconnected',disconnected);
      status.removeEventListener('characteristicvaluechanged',notify);
    }
  }

  async function upload() {
    if (busy) return;
    busy=true;
    const controls=[...document.querySelectorAll('.uploadBtn'),ble,hardware].filter(el=>!el.disabled);
    controls.forEach(el=>el.disabled=true);
    try {
      preventStandby();
      const service = await connectBLE(SERVICE_UUID,null,{wallpapers:true});
      detected=connectedHardwareId;
      await preview(ble);
      const items = await byId('previewBle').job;
      const label = ble.selectedOptions[0].textContent;
      if (!confirm(label+' · '+FIRMWARE_TARGETS[detected].label+'\n\n'+t('wallpaperPackHint')+' '+t('wallpaperPackRestart'))) {
        window.GlobalUI?.setStatus(t('statusReady'));
        return;
      }
      window.GlobalUI?.showProgress(t('wallpaperPackage'));
      await send(service,items);
      window.GlobalUI?.announce(t('wallpaperPackDone'));
    } catch (error) {
      const message = error.message || t('wallpaperPackFailed');
      window.GlobalUI?.error(message);
      alert(message);
    } finally {
      if (device?.gatt?.connected) device.gatt.disconnect();
      busy=false;
      controls.forEach(el=>el.disabled=false);
    }
  }

  function refresh() {
    document.querySelectorAll('[data-wp]').forEach(el => el.textContent=t(el.dataset.wp));
    preview(usb);
    preview(ble);
  }
  function init() {
    usb.value=ble.value='painted';
    usb.dispatchEvent(new Event('change'));
    button.disabled=false;
    button.addEventListener('click',upload);
    for (const select of [usb,ble]) select.addEventListener('change',()=>preview(select));
    hardware.addEventListener('change',()=>{detected=null; refresh();});
    document.addEventListener('wallpaper-locale',refresh);
    document.addEventListener('sr-hardware',e=>{
      if (sizes[e.detail]) {detected=e.detail; preview(ble);}
    });
    refresh();
  }
  return {init,send};
})();
WallpaperPackages.init();
