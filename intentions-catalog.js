// The published canonical catalog includes complete entries for local encoding.
(function (global) {
  'use strict';
  const url = 'https://drlechk.github.io/smartrosary-intentions/intentions-data.json';
  const fallback = 'intentions/intentions-data.json';
  async function load() {
    for (const source of [url, fallback]) {
      try {
        const response = await fetch(source, { cache: 'no-cache', signal: AbortSignal.timeout(8000) });
        if (!response.ok) continue;
        const data = validateCatalog(await response.json());
        if (data.items.every(item => typeof item.language === 'string' &&
            /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(item.language) &&
            Intl.getCanonicalLocales(item.language)[0] === item.language)) return data;
      } catch { /* The pinned copy also works when the catalog is unavailable. */ }
    }
    throw new Error('intentionsCatalogError');
  }

  function validateCatalog(catalog) {
    if (!catalog || !Array.isArray(catalog.items) || !catalog.items.length) {
      throw new Error('intentionsCatalogError');
    }
    const ids = new Set();
    for (const item of catalog.items) {
      if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id) ||
          typeof item.label !== 'string' || !Array.isArray(item.entries) ||
          !item.entries.length || item.count !== item.entries.length ||
          item.entries.some(entry => !entry || typeof entry.title !== 'string' ||
            typeof entry.desc !== 'string')) {
        throw new Error('intentionsCatalogError');
      }
      if (item.months !== undefined && (!Array.isArray(item.months) || item.months.length !== item.count ||
          new Set(item.months).size !== item.count ||
          item.months.some(v => typeof v !== 'string' || !/^20[2-9][0-9]-(0[1-9]|1[0-2])$/.test(v)))) {
        throw new Error('intentionsCatalogError');
      }
      ids.add(item.id);
    }
    return catalog;
  }

  function buildSelection(catalog, selectedIds, hardwareId, planned = []) {
    validateCatalog(catalog);
    const ids = new Set(selectedIds);
    if (!ids.size) return null;
    const items = catalog.items.filter(item => ids.has(item.id));
    if (items.length !== ids.size) throw new Error('intentionsCatalogError');
    // Preserve catalog order and each package's ordered entries.
    const entries = items.flatMap(item => {
      const descs = item.layouts?.[hardwareId];
      if (!descs) return item.entries;
      if (!Array.isArray(descs) || descs.length !== item.entries.length) throw new Error('intentionsCatalogError');
      const plain = value => value.replaceAll('-\n','').replaceAll('\n',' ');
      return item.entries.map((entry,i) => {
        if(typeof descs[i] !== 'string' || plain(descs[i]) !== plain(entry.desc)) throw new Error('intentionsCatalogError');
        return {...entry,desc:descs[i]};
      });
    });
    if (entries.length > 32) throw new Error('intentionsTooMany');
    const titles = entries.map(entry => entry.title);
    const model = {
      numIntentions: entries.length,
      iS: titles.join('\n'),
      titles,
      descs: entries.map(entry => entry.desc),
    };
    const data = global.IntentionsNVS.buildIntentionsBin(model);
    const months = items.flatMap(item => planned.includes(item.id) && item.months ?
      item.months : Array(item.count).fill(null));
    return { model, data, months, filename: 'nvs-intentions-selection.bin',
      label: items.map(item => item.label).join(' + ') };
  }

  global.IntentionsCatalog = { url, fallback, load, validateCatalog, buildSelection };
})(window);
