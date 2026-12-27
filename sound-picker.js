// Customize a private copy of the complete voice image before USB or BLE writes.
async function packAudio(bytes, voice, catalog, selected, load) {
  const sha = async data => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)),
    n => n.toString(16).padStart(2, '0')).join('');
  if (bytes.length !== 0x134000 || await sha(bytes) !== voice.sha256) throw Error('Audio checksum');
  const chosen = catalog.themes.filter(t => selected.includes(t.id));
  if (!chosen.length || chosen.length > 3 || chosen.length !== selected.length ||
      chosen.reduce((sum,t) => sum + t.blocks, 0) > voice.themeBlocks) throw Error('Audio capacity');
  const {instance} = await WebAssembly.instantiate(await load('vendor/littlefs/wallpaper.wasm'));
  const api = instance.exports;
  api._initialize();
  const memory = new Uint8Array(api.memory.buffer);
  memory.set(bytes, api.audio_image());
  if (api.mount_audio()) throw Error('Audio mount');
  function filename(id) {
    if (!Number.isInteger(id) || id < 0 || id > 30) throw Error('Sound ID');
    memory.set(new TextEncoder().encode('tone'+String(id).padStart(2,'0')+'.bin\0'),api.filename());
  }
  for (const id of catalog.preselected) {
    if (selected.includes(id)) continue;
    filename(id);
    if (api.remove_file()) throw Error('Audio remove');
  }
  for (const theme of chosen) {
    if (catalog.preselected.includes(theme.id)) continue;
    const data = await load(theme.path);
    if (data.length > 434316 || await sha(data) !== theme.sha256) throw Error('Sound checksum');
    filename(theme.id);
    memory.set(data, api.buffer());
    if (api.append(data.length)) throw Error('Audio write');
  }
  if (api.remaining() < 2) throw Error('Audio full');
  const start = api.finish();
  if (!start) throw Error('Audio close');
  return memory.slice(start, start + bytes.length);
}

if (typeof module !== 'undefined') module.exports = {packAudio};
else window.soundPicker = (() => {
  let selected, activeKey, url, pending, status = '';
  const pickers = () => document.querySelectorAll('details[data-tones]');
  const sum = themes => themes.reduce((n,t) => n + t.blocks, 0);
  const load = async path => {
    const response = await fetch(path);
    if (!response.ok) throw Error(path);
    return new Uint8Array(await response.arrayBuffer());
  };
  function render(catalog, voice, lang, t) {
    if (!catalog?.themes || !voice) return;
    selected ??= new Set(catalog.preselected);
    const used = sum(catalog.themes.filter(theme => selected.has(theme.id)));
    const remaining = voice.themeBlocks - used;
    const key = voice.sha256 + ':' + [...selected].sort().join(',');
    if (activeKey !== key) {
      activeKey = key;
      if (url?.startsWith('blob:')) URL.revokeObjectURL(url);
      url = null;
      pending = null;
      status = '';
      if (remaining < 0 || !selected.size || selected.size > 3) status = 'tonesFull';
      else if (selected.size === catalog.preselected.length && catalog.preselected.every(id=>selected.has(id))) {
        url = voice.path;
      } else {
        status = 'tonesBusy';
        const ids = [...selected];
        const job = load(voice.path).then(data => packAudio(data, voice, catalog, ids, load));
        pending = job;
        job.then(data => {
          if (job !== pending) return;
          url = URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));
          status = '';
        }).catch(() => {
          if (job === pending) status = 'tonesError';
        }).finally(() => {
          if (job !== pending) return;
          pending = null;
          updateAudioVersionHint();
          document.dispatchEvent(new Event('audio-selection-change'));
        });
      }
    }
    for (const box of pickers()) {
      box.hidden = false;
      box.setAttribute('aria-busy',String(!!status));
      const title = box.querySelector('summary');
      title.textContent = t('tonesLabel') + ' (' + selected.size + '/3' + ')';
      box.querySelector('p').textContent = t('tonesReplace');
      box.querySelector('output').textContent = status ? t(status) : t('tonesFree').replace('{n}', remaining*4);
      if (status === 'tonesFull' || status === 'tonesError') box.open = true;
      const reset = box.querySelector(':scope > button');
      reset.textContent = t('tonesReset');
      const list = box.querySelector('div');
      function change() {
        render(catalog, voice, lang, t);
        document.dispatchEvent(new Event('audio-selection-change'));
      }
      reset.onclick = () => { selected = new Set(catalog.preselected); change(); };
      if (list.childElementCount !== catalog.themes.length) {
        list.replaceChildren(...catalog.themes.map(() => {
          const row = document.createElement('section');
          const label = document.createElement('label');
          const input = document.createElement('input');
          input.type = 'checkbox';
          label.append(input,document.createElement('span'));
          const play = document.createElement('button');
          play.type = 'button';
          play.textContent = '▶';
          row.append(label, play);
          return row;
        }));
      }
      catalog.themes.forEach((theme,i) => {
        const row = list.children[i], label = row.firstChild, input = label.firstChild;
        const play = row.lastChild;
        label.lastChild.textContent = theme.names[lang] || theme.names.en;
        play.title = t('listenTone') + ' · ' + label.lastChild.textContent;
        play.setAttribute('aria-label',play.title);
        play.onclick = () => {
          let sound = box.querySelector('audio');
          if (!sound) {
            sound = document.createElement('audio');
            box.append(sound);
            const stop = () => box.querySelectorAll('button[data-playing]').forEach(btn => {
              delete btn.dataset.playing;
              btn.textContent = '▶';
            });
            sound.onpause = sound.onended = stop;
            box.addEventListener('toggle', () => { if (!box.open) sound.pause(); });
          }
          if (play.dataset.playing) { sound.pause(); return; }
          document.querySelectorAll('audio').forEach(audio=>audio.pause());
          sound.src = theme.preview;
          sound.play().then(() => {
            play.dataset.playing = 'true';
            play.textContent = '■';
          }).catch(error => {
            if (error.name !== 'AbortError') box.querySelector('output').textContent = t('noSample');
          });
        };
        input.checked = selected.has(theme.id);
        input.disabled = input.checked ? selected.size === 1 : selected.size >= 3 || theme.blocks > remaining;
        input.onchange = () => {
          if (input.checked) selected.add(theme.id);
          else selected.delete(theme.id);
          change();
        };
      });
    }
  }
  return {render, selection:catalog=>catalog.themes.filter(theme=>selected?.has(theme.id)), path:voice=>activeKey?.startsWith(voice.sha256+':') ? url : null};
})();
