// The five USB previews use the exact LVGL files extracted from each filesystem.
(() => {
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
  const usb = byId('wallpaperUsb');
  const strip = byId('previewUsb');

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

  async function preview() {
    document.querySelector('.usb-case img').src =
      usb.value === 'graphic' ? 'design/rosary-usb-graphic.webp' : 'design/rosary-usb.webp';
    const job = load(hardware.value, usb.value);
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
      retry.onclick = preview;
      strip.replaceChildren(retry);
    } finally {
      if (strip.job === job) strip.setAttribute('aria-busy','false');
    }
  }

  function refresh() {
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
