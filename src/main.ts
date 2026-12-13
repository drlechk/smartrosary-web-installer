import './device-preview';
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
  function select(mode: Transport) {
    buttons.forEach((button,id) => button.setAttribute('aria-pressed',String(mode === id)));
    // Leave the hardware capability checks and transfer state to the installer.
    grid?.setAttribute('data-transport', mode);
  }
  for (const id of ['Bluetooth','USB'] as const) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = id;
    button.addEventListener('click', () => select(id));
    buttons.set(id, button);
    nav.append(button);
  }
  grid.before(nav);
  select(location.hash === '#usbBox' ? 'USB' : 'Bluetooth');
  addEventListener('hashchange', () => {
    if (location.hash === '#usbBox') select('USB');
    else if (location.hash.startsWith('#ota')) select('Bluetooth');
  });
}
addEventListener('DOMContentLoaded', () => { enableTheme(); installationTabs(); });
