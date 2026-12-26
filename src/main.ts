import './project-links';
import { skillDownloads } from './skill';
import { setupWizard } from './setup';
import { installation, initialTransport } from './installation';
import './browser-hint';
import './language-links';
import { enableTheme } from './theme';

type Transport = 'USB' | 'Bluetooth';

function installationTabs() {
  const grid = document.querySelector<HTMLElement>('.action-grid');
  if (!grid) return;
  const nav = document.createElement('div');
  nav.className = 'sr-tabs';
  const buttons = new Map<Transport, HTMLButtonElement>();
  let usbOnly = false;
  function select(mode: Transport) {
    if (usbOnly && mode === 'Bluetooth') return;
    buttons.forEach((button,id) => button.setAttribute('aria-pressed',String(mode === id)));
    // Leave the hardware capability checks and transfer state to the installer.
    grid?.setAttribute('data-transport', mode);
  }
  for (const id of ['USB','Bluetooth'] as const) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = id;
    button.addEventListener('click', () => select(id));
    buttons.set(id, button);
    nav.append(button);
  }
  document.getElementById('openUsbWallpapers')?.addEventListener('click', () => {
    select('USB');
    const wallpaper=document.querySelector<HTMLInputElement>('#usbChoices input[value="wallpaper"]');
    if (document.querySelector<HTMLSelectElement>('#usbMode')?.value==='partial' && !wallpaper?.checked) wallpaper?.click();
    document.getElementById('wallpaperUsb')?.focus({preventScroll:true});
  });
  const skillTab=skillDownloads();
  nav.append(skillTab);
  grid.before(nav);
  function requestedTransport(newDevice:boolean) {
    const target=document.getElementById(location.hash.slice(1));
    return initialTransport(newDevice, target?.closest('#usbBox') ? '#usbBox' : location.hash);
  }
  select(requestedTransport(false));
  const start = document.querySelector<HTMLElement>('#deviceStart');
  const scope = document.querySelector<HTMLSelectElement>('#usbMode');
  const main = start?.closest('main');
  const back = document.querySelector<HTMLButtonElement>('#startBack');
  if (main && scope && back) {
    nav.prepend(back);
    const wizard = setupWizard(main);
    const progress = document.getElementById('globalProg');
    if (progress) {
      const updateBack = () => { back.disabled = progress.classList.contains('is-active'); };
      new MutationObserver(updateBack).observe(progress, {attributes:true, attributeFilter:['class']});
      updateBack();
    }
    back.addEventListener('click', () => {
      if (progress?.classList.contains('is-active')) return;
      wizard.clear();
      const previous = usbOnly ? 'full' : 'partial';
      main.setAttribute('data-choosing', '');
      main.removeAttribute('data-new-device');
      usbOnly = false;
      const url = new URL(location.href);
      url.searchParams.delete('setup');
      url.hash = '';
      history.replaceState(history.state, '', url);
      // A new choice must never inherit consent to erase the device.
      scope.value = 'partial';
      scope.dispatchEvent(new Event('change'));
      main.querySelector<HTMLButtonElement>('[data-install="' + previous + '"]')?.focus({preventScroll:true});
      start?.scrollIntoView({block:'center'});
    });
    for (const option of main.querySelectorAll<HTMLButtonElement>('[data-install]')) {
      option.addEventListener('click', () => {
        if (!main.hasAttribute('data-choosing')) return;
        const full = option.dataset.install === 'full';
        usbOnly = full;
        main.toggleAttribute('data-new-device',full);
        const wireless = buttons.get('Bluetooth')!;
        if (full) wireless.remove();
        else nav.insertBefore(wireless,skillTab);
        scope.value = full ? 'full' : 'partial';
        scope.dispatchEvent(new Event('change'));
        const transport = requestedTransport(full);
        select(transport);
        main.removeAttribute('data-choosing');
        if (full && location.hash.startsWith('#ota')) history.replaceState(null,'','#usbBox');
        if (full) { wizard.open(); return; }
        const anchor = document.getElementById(location.hash.slice(1));
        if (anchor?.getClientRects().length) anchor.scrollIntoView({block:'start'});
        const focus = location.hash === '#installation'
          ? document.querySelector<HTMLElement>('#installation summary')
          : transport === 'Bluetooth' ? buttons.get('Bluetooth') : document.getElementById('firmwareHardware');
        focus?.focus({preventScroll:true});
      });
    }
    // Use the ordinary choice so all transport and erase safeguards stay in force.
    const setup = new URLSearchParams(location.search).get('setup');
    if (setup === 'android') {
      main.querySelector<HTMLButtonElement>('[data-install="full"]')?.click();
      document.getElementById('androidSetup')?.click();
    } else if (setup === 'existing') {
      main.querySelector<HTMLButtonElement>('[data-install="partial"]')?.click();
    }
  }
  // The fragment can already be set after switching back to the USB tab.
  document.getElementById('installation')?.addEventListener('click', event => {
    if(event.target instanceof HTMLAnchorElement && event.target.hash==='#otaAudioBox'){
      select('Bluetooth');
    }
  });
  addEventListener('hashchange', () => {
    if (['#usbBox','#installation'].includes(location.hash)) select('USB');
    else if (location.hash.startsWith('#ota')) select('Bluetooth');
    if(!usbOnly && location.hash==='#otaAudioBox') document.getElementById('otaAudioBox')?.scrollIntoView();
  });
}
addEventListener('DOMContentLoaded', () => { enableTheme(); installationTabs(); setupGuide(); });

const clockLabels:Record<string,string> = {
  "en": "Clock and history",
  "de": "Uhrzeit und Verlauf",
  "pl": "Zegar i historia",
  "fr": "Horloge et historique",
  "es": "Reloj e historial",
  "pt": "Relógio e histórico",
  "it": "Orologio e cronologia"
};

function setupGuide(){
  const guide=document.querySelector<HTMLDetailsElement>('#installation')!;
  const hardware=document.querySelector<HTMLSelectElement>('#firmwareHardware')!;
  const device=new URLSearchParams(location.search).get('device');
  const index=Array.from(hardware.options).findIndex(option=>option.value===device);
  if(index>=0 && index!==hardware.selectedIndex){
    hardware.selectedIndex=index;
    hardware.dispatchEvent(new Event('change'));
  }
  function showGuide(){
    if(location.hash==='#installation')guide.open=true;
  }
  function render(){
    const lang=document.documentElement.lang;
    const id=hardware.value;
    const name=hardware.selectedOptions[0]!.text;
    const info=installation(lang,id,name,!!guide.closest('[data-new-device]'));
    document.getElementById('portTitle')!.textContent=info.port.title;
    document.getElementById('portPick')!.textContent=info.port.pick;
    document.getElementById('portCheck')!.textContent=info.port.check;
    guide.querySelector('summary span')!.textContent=info.title;
    guide.querySelector('small')!.textContent=name.replace('Waveshare 1.8','Waveshare ESP32-S3 Touch AMOLED 1.8');
    guide.querySelector('ol')!.replaceChildren(...info.steps.map(step=>{
      const li=document.createElement('li');
      li.textContent=step;
      return li;
    }));
    if (info.battery) {
      const first=document.createElement('li');
      const video=document.createElement('a');
      video.href=info.battery.href;
      video.textContent=info.battery.label+' ↗';
      video.target='_blank';
      video.rel='noopener noreferrer';
      first.append(video);
      if (guide.closest('[data-new-device]')) {
        const android = document.createElement('a');
        android.href = '?setup=android&lang='+encodeURIComponent(lang);
        android.textContent = document.getElementById('androidSetup')!.querySelector('strong')!.textContent;
        first.append(' · ',android);
      }
      guide.querySelector('ol')!.prepend(first);
    }
    const update=guide.querySelector('p')!;
    update.hidden=!info.update;
    update.textContent=info.update;
    if(info.voice){
      const audio=document.createElement('a');
      audio.href='#otaAudioBox';
      audio.textContent=info.voice.action+' ↓';
      update.append(document.createElement('br'),info.voice.update,document.createElement('br'),audio);
    }
    const link=guide.querySelector<HTMLAnchorElement>(':scope > a')!;
    link.textContent=(clockLabels[lang]??clockLabels.en)+' ↗';
    const target=new URL(link.href);
    target.searchParams.set('device',id);
    target.searchParams.set('lang',lang);
    link.href=target.href;

  }
  document.querySelector('#usbMode')?.addEventListener('change',render);
  hardware.addEventListener('change',render);
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  addEventListener('hashchange',showGuide);
  render();
  showGuide();
}
