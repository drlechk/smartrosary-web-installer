// Adapt the USB form in place. The existing controls and manifest builder remain
// the only source of truth for both the guided and the direct installation.
declare function t(key:string):string;
declare function selectedIntentionsBundle(id:string):unknown;
declare function loadAudioManifest():Promise<unknown>;
declare function selectedAudioItem(id:string):{path:string}|null;

const headings = {
  computer:['computerTitle','computerText'], hardware:['firmwareHardwareLabel','hardwareHelp'],
  language:['usbLanguage','guideLanguage'],
  tones:['tonesLabel','guideTones'], audio:['audioLanguageLabel','guideVoice'], wallpaper:['usbPictures','guideWalls'],
  intentions:['usbIntentions','guideIntentions'], review:['usbFull','guideReview']
} as const;
type Step = keyof typeof headings;
const steps = Object.keys(headings) as Step[];

export function setupWizard(main:HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(id:string) => document.getElementById(id) as T;
  const select = (id:string) => get<HTMLSelectElement>(id);
  const model = select('firmwareHardware');
  const choices = get('setupRoutes');
  const title = get('stepTitle');
  const other = get<HTMLDetailsElement>('otherModels');
  const next = get<HTMLButtonElement>('stepNext');
  const back = get<HTMLButtonElement>('stepBack');
  const sample = get('voiceSamples').querySelector('audio')!;
  const failure = get('voiceSamples').querySelector('p')!;
  const phone = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let android = false;
  if (phone) {
    get('guided').querySelector('strong')!.dataset.copy = 'computerTitle';
    get('guided').querySelector('span')!.dataset.copy = 'computerText';
    get('expert').hidden = true;
  }
  let page:Step|'choice'|undefined;
  const hasAudio = () => model.value !== 'esp32-c3-01';
  const route = () => steps.filter(step => (step !== 'audio' && step !== 'tones') || hasAudio());
  const round = () => !model.value.includes('1-8-');
  const selected = (id:string) => select(id).selectedOptions[0]?.textContent ?? '';
  const row = (id:string) => get(id).closest('tr')!;

  function preview() {
    const voice = selectedAudioItem('audioLanguage');
    const src = page === 'audio' && voice
      ? voice.path.replace(/audio-rosary\.bin$/, select('sampleClip').value+'.mp3') : '';
    if ((sample.getAttribute('src') || '') === src) return;
    sample.pause();
    failure.hidden = true;
    if (src) sample.src = src;
    else sample.removeAttribute('src');
    sample.load();
  }
  sample.onerror = () => { if (sample.hasAttribute('src')) failure.hidden = false; };
  select('sampleClip').onchange = preview;

  function review() {
    const list = get('setupReview');
    list.replaceChildren();
    function add(label:string, value:string) {
      const term = document.createElement('dt'), detail = document.createElement('dd');
      term.textContent = t(label).replace(/\s*:$/,'');
      detail.textContent = value;
      list.append(term,detail);
      return detail;
    }
    add('firmwareHardwareLabel',selected(model.id));
    add('usbLanguage',selected('language'));
    if (hasAudio()) {
      const tones = get('usbBox').querySelectorAll('[data-tones] input:checked + span');
      if (tones.length) add('tonesLabel', [...tones].map(name=>name.textContent).join(', '));
      add('usbAudio',selected('audioLanguage') || t('usbNeedAudio'));
    }
    add('usbPictures',selected('wallpaperUsb'));
    const intentions = [...get('intentions').querySelectorAll('input:checked')];
    const packages = add('usbIntentions',intentions.map(input=>input.parentElement?.textContent).join(', ') || '—');
    for (const input of intentions) {
      const original = input.parentElement?.parentElement?.querySelector('a[data-original]');
      if (original) packages.append(document.createElement('br'), original.cloneNode(true));
    }
  }

  function render() {
    get('roundHint').hidden = !round();
    for (const note of main.querySelectorAll<HTMLElement>('[data-copy="halfTurn"]')) note.hidden = round();
    choices.hidden = page !== 'choice';
    get('routeTitle').textContent = t(android ? 'androidTitle' : 'routeTitle');
    get('routeOptions').hidden = get('routeNote').hidden = android;
    get('androidGuide').hidden = !android;
    get('useAndroid').hidden = page !== 'computer';
    const lang = document.documentElement.lang.split('-')[0] ?? 'en';
    const localized = /^(de|en|pl|fr|es|pt)$/.test(lang) ? lang : 'en';
    get<HTMLAnchorElement>('androidDownload').href = 'https://drlechk.github.io/smartrosary/app-'+localized+'.html';
    const guided = !!page && page !== 'choice';
    get('setupHeader').hidden = !guided;
    get('setupActions').hidden = !guided || phone;
    get('voiceSamples').hidden = page !== 'audio';
    get('modelChoices').hidden = page !== 'hardware';
    get('setupLaptop').toggleAttribute('hidden',page !== 'computer');
    get('setupReview').hidden = page !== 'review';
    const showStorage = page === 'review' && !round() && !phone;
    get('sdExpand').hidden = !showStorage;
    if (showStorage) {
      const manual = new URL('https://drlechk.github.io/smartrosary-howto/howto/guide.html');
      manual.searchParams.set('lang', document.documentElement.lang);
      manual.searchParams.set('device', model.value);
      manual.hash = 'sdGuide';
      get<HTMLAnchorElement>('sdManual').href = manual.href;
    }
    const rows:Record<string,Step> = {
      language:'language',intentions:'intentions',audioBackendUsb:'audio',
      audioLanguage:page === 'tones' ? 'tones' : 'audio',wallpaperUsb:'wallpaper',usbErase:'review'
    };
    for (const tr of get('usbBox').querySelectorAll('.controls-table tr')) tr.classList.remove('setup-current');
    for (const [id,step] of Object.entries(rows)) if (step === page) row(id).classList.add('setup-current');
    preview();
    if (!page || page === 'choice') return;
    const sequence = route();
    const count = sequence.indexOf(page)+1;
    const bar = get<HTMLProgressElement>('stepBar');
    bar.max = sequence.length;
    bar.value = count;
    get('stepCount').textContent = count+' / '+sequence.length;
    get('stepCount').hidden = bar.hidden = phone;
    const [label,body] = headings[page];
    title.textContent = t(label).replace(/\s*:$/,'');
    get('stepText').textContent = t(phone?'firstComputer':body);
    for(const button of main.querySelectorAll<HTMLButtonElement>('[data-model]')){
      button.setAttribute('aria-pressed',String(button.dataset.model===model.value));
    }
    if (page === 'review') review();
    next.hidden = page === 'review';
    next.disabled = (page === 'audio' || page === 'tones') && (!selectedAudioItem('audioLanguage') ||
      get('usbBox').querySelector('[data-tones]')?.getAttribute('aria-busy') === 'true');
    if (page === 'wallpaper') {
      next.disabled = get<HTMLSelectElement>('wallpaperUsb').disabled || !get('wallpaperEmpty').hidden;
    }
    if (page === 'intentions') {
      try { selectedIntentionsBundle('intentions'); }
      catch { next.disabled = true; } // The picker already displays the localized capacity error.
    }
  }

  function show(step:typeof page, viaApp=false) {
    android = viaApp;
    page = step;
    if (page) main.dataset.setup = page;
    else delete main.dataset.setup;
    if (page === 'hardware') other.open = round();
    if ((page === 'audio' || page === 'tones') && !selectedAudioItem('audioLanguage')) {
      void loadAudioManifest().then(result => {
        if (!result && (page === 'audio' || page === 'tones')) get('stepText').textContent = t('usbNeedAudio');
      });
    }
    if (page === 'tones') get('usbBox').querySelector<HTMLDetailsElement>('details[data-tones]')!.open = true;
    if (page !== 'tones') get('usbBox').querySelector<HTMLAudioElement>('[data-tones] audio')?.pause();
    render();
    const target = page === 'choice' ? get('routeTitle') : page ? title : model;
    target.focus({preventScroll:true});
    (page === 'choice' ? choices : get('usbBox')).scrollIntoView({block:'start',behavior:'instant'});
  }

  function translate() {
    for(const el of main.querySelectorAll<HTMLElement>('[data-copy]')) el.textContent = t(el.dataset.copy!);
    render();
  }
  get('guided').onclick = () => show('computer');
  get('androidSetup').onclick = get('useAndroid').onclick = () => show('choice',true);
  get('androidBack').onclick = () => show('choice');
  get('expert').onclick = () => show(undefined);
  for(const button of main.querySelectorAll<HTMLButtonElement>('[data-model]')){
    button.onclick = () => {
      if (model.value === button.dataset.model) return;
      model.value = button.dataset.model!;
      model.dispatchEvent(new Event('change',{bubbles:true}));
      if (!round()) other.open = false;
    };
  }
  other.ontoggle = () => { if (round() && page === 'hardware') other.open = true; };
  get('intentions').addEventListener('change',render);
  document.addEventListener('wallpaper-packing',render);
  get('wallpaperUsb').addEventListener('change',() => queueMicrotask(render));
  model.addEventListener('change',render);
  document.addEventListener('usb-locale',translate);
  document.addEventListener('audio-selection-change',render);
  new MutationObserver(render).observe(select('audioLanguage'),{childList:true});
  next.onclick = () => {
    if (!page || page === 'choice' || page === 'review') return;
    show(route()[route().indexOf(page)+1]);
  };
  back.onclick = () => {
    if (!page || page === 'choice' || get('globalProg').classList.contains('is-active')) return;
    show(route()[route().indexOf(page)-1] ?? 'choice');
  };
  translate();
  return {
    open: () => show('choice'),
    clear: () => {page = undefined; delete main.dataset.setup; render();}
  };
}
