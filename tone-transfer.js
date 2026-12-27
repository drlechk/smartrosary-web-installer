// Firmware 2.04+ treats INFO_CTRL 0x71 as one complete selection of SRT1 files.
// Never invoke the voice installer or raw flash on this path, even on failure.
const toneTransfer = (() => {
  function crc32(bytes) {
    let v = -1;
    for (const byte of bytes) {
      v ^= byte;
      for (let b=0;b<8;b++) v = (v >>> 1) ^ ((v & 1) ? 0xedb88320 : 0);
    }
    return ~v >>> 0;
  }
  async function prepare(list, load) {
    if (!list.length || list.length > 3 || new Set(list.map(t => t.id)).size !== list.length)
      throw Error('toneInvalid');
    const begin = Uint8Array.of(0x71,0,list.length,...new Array(9*list.length).fill(0));
    const view = new DataView(begin.buffer);
    const files = [];
    for (const [i,t] of list.entries()) {
      if (!Number.isInteger(t.id) || t.id<0 || t.id>=32 ||
          t.path !== 'audio/themes/tone'+String(t.id).padStart(2,'0')+'.bin') throw Error('toneInvalid');
      const bytes = await load(t.path);
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      if (bytes.length<=16 || bytes.length>72016 ||
          new TextDecoder().decode(bytes.slice(0,4))!=='SRT1' ||
          Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==t.sha256) throw Error('toneInvalid');
      begin[3+9*i]=t.id;
      view.setUint32(4+9*i,bytes.length,true);
      view.setUint32(8+9*i,crc32(bytes),true);
      files.push(bytes);
    }
    return {begin,files};
  }

  // Subscribe before writing. Serial can deliver the notification before the write resolves.
  function exchange(link,payload,check,timeout) {
    return new Promise((resolve,reject) => {
      let done=false, acknowledged=false, written=false;
      function finish(error) {
        if (done || (!error && !(acknowledged && written))) return;
        done=true;
        clearTimeout(timer);
        link.status.removeEventListener('characteristicvaluechanged',event);
        link.device.removeEventListener('gattserverdisconnected',lost);
        if (error) reject(error); else resolve();
      }
      const lost=()=>finish(Error('toneFailed'));
      const timer=setTimeout(()=>finish(Error(payload[0]===0x41?'errorConsent':'toneFailed')),timeout);
      function event(e) {
        try {
          if (check(e.target.value)) { acknowledged=true; finish(); }
        } catch (error) { finish(error); }
      }
      link.status.addEventListener('characteristicvaluechanged',event);
      link.device.addEventListener('gattserverdisconnected',lost);
      Promise.resolve().then(()=>link.ctrl.writeValueWithResponse(payload))
        .then(()=>{ written=true; finish(); },lost);
    });
  }
  async function transmit(link,prepared,progress) {
    function send(p,expected) {
      return exchange(link,p,v=>{
        if (v.byteLength!==7 || v.getUint8(0)!==0x71 || v.getUint8(1)!==p[1]) return false;
        const code=v.getUint8(2);
        if (code) throw Error(({1:'toneVersion',3:'toneInvalid',4:'toneFull'})[code] || 'toneFailed');
        if (v.getUint32(3,true)!==expected) throw Error('toneFailed');
        return true;
      },p[1]===2?45000:8000);
    }
    const total=prepared.files.reduce((sum,b)=>sum+b.length,0);
    const chunk=link.device.transport==='usb'?480:160;
    await send(prepared.begin,0);
    let offset=0;
    for (const bytes of prepared.files) {
      for (let i=0;i<bytes.length;i+=chunk) {
        const part=bytes.subarray(i,i+chunk);
        const packet=new Uint8Array(6+part.length);
        packet[0]=0x71;packet[1]=1;
        new DataView(packet.buffer).setUint32(2,offset,true);
        packet.set(part,6);
        offset+=part.length;
        await send(packet,offset);
        progress(Math.floor(99*offset/total));
      }
    }
    await send(Uint8Array.of(0x71,2),total);
    progress(100);
  }
  function supported(version) {
    const m=/^v?(\d+)\.(\d+)(?:\.|$)/i.exec(version);
    return !!m && (+m[1]>2 || (+m[1]===2 && +m[2]>=4));
  }
  async function run(usb,selection,progress) {
    const uuid={OTA_SVC:SERVICE_UUID,INFO_CTRL:INFO_CTRL_UUID,INFO_SETTINGS:INFO_SETTINGS_UUID,STATUS:STATUS_CHAR_UUID};
    let dev;
    try {
      if (usb) {
        const port=await navigator.serial.requestPort();
        const {openUsbDevice}=await import('./vendor/dashboard-usb.js');
        dev=await openUsbDevice(uuid,port,40000);
      } else {
        dev=await navigator.bluetooth.requestDevice({filters:[{services:[SERVICE_UUID]}]});
        await dev.gatt.connect();
      }
      const svc=await dev.gatt.getPrimaryService(SERVICE_UUID);
      const link={device:dev,ctrl:await svc.getCharacteristic(INFO_CTRL_UUID),
        status:await svc.getCharacteristic(STATUS_CHAR_UUID)};
      await link.status.startNotifications();
      progress('toneConsent');
      await exchange(link,Uint8Array.of(0x41),v=>{
        if (v.byteLength!==1) return false;
        if (v.getUint8(0)===0xa0) throw Error('errorConsent');
        return v.getUint8(0)===0xa1;
      },30000);
      const version=await readFirmwareVersion(svc);
      if (!S3_AMOLED_HARDWARE_IDS.has(connectedHardwareId) || !supported(version)) throw Error('toneVersion');
      progress(0);
      const prepared=await prepare(selection,async path=>{
        const res=await fetch(path,{signal:AbortSignal.timeout(15000)});
        if (!res.ok) throw Error('toneFailed');
        return new Uint8Array(await res.arrayBuffer());
      });
      await transmit(link,prepared,progress);
    } finally { if (dev?.gatt?.connected) await dev.gatt.disconnect(); }
  }

  function init() {
    const get=id=>document.getElementById(id);
    const card=get('separateSounds'), dialog=get('toneDialog'), list=get('toneOptions');
    const launch=get('toneChoose'), send=get('toneSend'), close=get('toneClose'), output=get('toneStatus');
    const grid=card.closest('.action-grid');
    const usb=()=>grid.dataset.transport==='USB';
    let busy=false;
    let selected=new Set();
    let saved=[];
    function labels() {
      for (const el of document.querySelectorAll('[data-tone-label]')) el.textContent=t(el.dataset.toneLabel);
      launch.textContent=t('toneChoose');
      sync();
      card.hidden=usb();
    }
    new MutationObserver(labels).observe(grid,{attributes:true,attributeFilter:['data-transport']});
    document.addEventListener('wallpaper-locale',labels);
    get('firmwareHardware').addEventListener('change',labels);
    labels();
    function status(message, wired=false) {
      const meter=get(wired?'usbToneProgress':'toneProgress');
      const target=wired?get('usbToneStatus'):output;
      meter.hidden=typeof message!=='number';
      if (!meter.hidden) meter.value=message;
      target.textContent=meter.hidden?t(message):message+' %';
    }
    function sync() {
      for (const c of list.querySelectorAll('input')) c.disabled=busy || (!c.checked && selected.size>=3);
      send.disabled=busy || !saved.length;
      launch.disabled=busy;
      get('toneSelection').textContent=saved.map(x=>x.names[currentLang]||x.names.en).join(' · ');
      get('toneCount').textContent=selected.size+'/3';
      get('toneApply').disabled=busy || !list.childElementCount;
      close.disabled=busy;
      send.textContent=t('connectUpload');
    }
    function pause() { list.querySelectorAll('audio').forEach(el=>el.pause()); }
    close.onclick=()=>dialog.close();
    get('toneApply').onclick=()=>{
      saved=Array.from(selected);
      sync();dialog.close();status('');
    };
    dialog.oncancel=e=>{ if (busy) e.preventDefault(); };
    dialog.onclose=()=>{pause();send.textContent=t('connectUpload');};
    launch.onclick=async()=>{
      if (busy || dialog.open) return;
      selected=new Set();
      list.replaceChildren();
      sync();status('');get('toneCount').textContent=t('statusPreparing');dialog.showModal();
      try {
        const catalog=await loadAudioManifest();
        if (!dialog.open) return;
        for (const theme of catalog.themes) {
          const row=document.createElement('div'), label=document.createElement('label');
          const input=document.createElement('input'), name=document.createElement('span');
          const audio=document.createElement('audio');
          input.type='checkbox';
          if(saved.some(x=>x.id===theme.id)){input.checked=true;selected.add(theme);}
          name.textContent=theme.names[currentLang] || theme.names.en;
          input.onchange=()=>{
            if (input.checked && selected.size<3) selected.add(theme);
            else { selected.delete(theme); input.checked=false; }
            sync();
          };
          audio.preload='metadata';audio.controls=true;audio.src=theme.preview;
          audio.setAttribute('aria-label',name.textContent);
          audio.onplay=()=>list.querySelectorAll('audio').forEach(el=>{if (el!==audio) el.pause();});
          label.append(input,name);row.append(label,audio);list.append(row);
        }
        status('');sync();
      } catch { get('toneCount').textContent=t('toneFailed'); }
    };
    // USB uses the same checked themes for a voice package or a tone-only transfer.
    const wiredButton=get('usbToneSend');
    const picker=wiredButton.closest('details');
    picker.addEventListener('change',()=>{if(!busy)status('',true);});
    async function transfer(wired,themes){
      if (busy || wired!==usb() || !themes.length || dialog.open) return;
      const report=msg=>status(msg,wired);
      busy=true;
      sync();
      pause();
      picker.querySelector('audio')?.pause();
      const controls=[...document.querySelectorAll('main button, main select, main input')].filter(el=>!el.inert);
      controls.forEach(el=>el.inert=true);
      report('statusConnecting');
      try {
        await run(wired,themes,report);
        report('toneDone');
      } catch (e) {
        report(t(e.message)?e.message:e.name==='NotFoundError'?'':'toneFailed');
      } finally {
        controls.forEach(el=>el.inert=false);
        busy=false;
        sync();
      }
    }
    send.onclick=()=>transfer(false,saved);
    wiredButton.onclick=()=>{
      if(!audioManifest || !S3_AMOLED_HARDWARE_IDS.has(get('firmwareHardware').value) ||
          document.querySelector('main[data-new-device]'))return;
      return transfer(true,window.soundPicker.selection(audioManifest));
    };
  }
  return {init,prepare,transmit,supported,exchange,crc32};
})();
if (typeof module!=='undefined') module.exports=toneTransfer;
else document.addEventListener('DOMContentLoaded',toneTransfer.init);
