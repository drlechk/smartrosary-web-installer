import { translated } from './theme';

const copy = {
  "de": {
    "optional": "Optional · unabhängig von der Firmware",
    "title": "KI-Skill & MCP",
    "example": "Beispielansicht in ChatGPT",
    "purpose": "Lade den Smart Rosary Skill herunter. Damit kannst du deinen verbundenen Rosary über das Dashboard von deinem KI-Assistenten verwalten lassen.",
    "open": "Downloads & Anleitung",
    "success": "Installation abgeschlossen",
    "access": "Verbinde den Rosary mit dem Dashboard und aktiviere WebMCP. Dein Assistent braucht Zugriff auf diese Werkzeuge. Änderungen bestätigst du im Dashboard.",
    "latest": "Aktuelle Version",
    "download": "Skill herunterladen (ZIP)",
    "bundle": "Codex mit Skill und lokaler MCP-Brücke (ZIP)",
    "guide": "Einrichtung und Beispiele ↗",
    "later": "Später"
  },
  "en": {
    "optional": "Optional · independent of firmware",
    "title": "AI skill & MCP",
    "example": "Example in ChatGPT",
    "purpose": "Download the Smart Rosary skill to let your chosen AI assistant manage your connected Rosary through the Dashboard.",
    "open": "Downloads & guide",
    "success": "Installation complete",
    "access": "Connect your Rosary to the Dashboard and enable WebMCP. Your assistant needs access to these tools. Confirm changes in the Dashboard.",
    "latest": "Latest version",
    "download": "Download skill (ZIP)",
    "bundle": "Codex skill and local MCP bridge (ZIP)",
    "guide": "Setup and examples ↗",
    "later": "Later"
  },
  "pl": {
    "optional": "Opcjonalnie · niezależnie od oprogramowania",
    "title": "Skill AI i MCP",
    "example": "Przykład w ChatGPT",
    "purpose": "Pobierz skill Smart Rosary, aby wybrany asystent AI mógł zarządzać połączonym różańcem przez panel.",
    "open": "Pobieranie i instrukcja",
    "success": "Instalacja zakończona",
    "access": "Połącz różaniec z panelem i włącz WebMCP. Asystent potrzebuje dostępu do tych narzędzi. Zmiany zatwierdzasz w panelu.",
    "latest": "Najnowsza wersja",
    "download": "Pobierz skill (ZIP)",
    "bundle": "Skill do Codex i lokalny most MCP (ZIP)",
    "guide": "Konfiguracja i przykłady ↗",
    "later": "Później"
  },
  "fr": {
    "optional": "Facultatif · indépendant du micrologiciel",
    "title": "Compétence IA et MCP",
    "example": "Exemple dans ChatGPT",
    "purpose": "Téléchargez la compétence Smart Rosary pour confier la gestion du chapelet connecté à votre assistant IA via le tableau de bord.",
    "open": "Téléchargements et guide",
    "success": "Installation terminée",
    "access": "Connectez le chapelet au tableau de bord et activez WebMCP. Votre assistant doit avoir accès à ces outils. Vous confirmez les modifications dans le tableau de bord.",
    "latest": "Dernière version",
    "download": "Télécharger la compétence (ZIP)",
    "bundle": "Compétence Codex et passerelle MCP locale (ZIP)",
    "guide": "Configuration et exemples ↗",
    "later": "Plus tard"
  },
  "es": {
    "optional": "Opcional · independiente del firmware",
    "title": "Habilidad de IA y MCP",
    "example": "Ejemplo en ChatGPT",
    "purpose": "Descarga la habilidad Smart Rosary para que tu asistente de IA gestione el rosario conectado desde el panel.",
    "open": "Descargas y guía",
    "success": "Instalación completada",
    "access": "Conecta el rosario al panel y activa WebMCP. Tu asistente necesita acceso a estas herramientas. Confirma los cambios en el panel.",
    "latest": "Última versión",
    "download": "Descargar habilidad (ZIP)",
    "bundle": "Habilidad para Codex y puente MCP local (ZIP)",
    "guide": "Configuración y ejemplos ↗",
    "later": "Más tarde"
  },
  "pt": {
    "optional": "Opcional · independente do firmware",
    "title": "Competência de IA e MCP",
    "example": "Exemplo no ChatGPT",
    "purpose": "Descarrega a competência Smart Rosary para que o teu assistente de IA possa gerir o terço ligado através do painel.",
    "open": "Transferências e guia",
    "success": "Instalação concluída",
    "access": "Liga o terço ao painel e ativa o WebMCP. O assistente precisa de acesso a estas ferramentas. Confirmas as alterações no painel.",
    "latest": "Versão mais recente",
    "download": "Descarregar competência (ZIP)",
    "bundle": "Competência para Codex e ponte MCP local (ZIP)",
    "guide": "Configuração e exemplos ↗",
    "later": "Mais tarde"
  },
  "it": {
    "optional": "Facoltativo · indipendente dal firmware",
    "title": "Skill IA e MCP",
    "example": "Esempio in ChatGPT",
    "purpose": "Scarica la skill Smart Rosary per far gestire il rosario connesso dal tuo assistente IA tramite il pannello.",
    "open": "Download e guida",
    "success": "Installazione completata",
    "access": "Collega il rosario al pannello e attiva WebMCP. Il tuo assistente deve avere accesso a questi strumenti. Conferma le modifiche nel pannello.",
    "latest": "Ultima versione",
    "download": "Scarica la skill (ZIP)",
    "bundle": "Skill per Codex e ponte MCP locale (ZIP)",
    "guide": "Configurazione ed esempi ↗",
    "later": "Più tardi"
  }
} as const;

export function skillDownloads(){
  const dialog=document.querySelector<HTMLDialogElement>('#skillDialog')!;
  const heading=document.getElementById('skillTitle')!;
  const version=document.getElementById('skillVersion')!;
  const tab=document.createElement('button');
  tab.type='button';
  tab.id='skillTab';
  tab.setAttribute('aria-haspopup','dialog');
  let words: typeof copy[keyof typeof copy]=copy.en;
  let completed=false;
  translated(locale=>{
    const lang=locale==='la'?'en':locale;
    words=copy[lang];
    for(const node of document.querySelectorAll<HTMLElement>('[data-skill]')){
      node.textContent=words[node.dataset.skill as keyof typeof words];
    }
    for(const image of document.querySelectorAll<HTMLImageElement>('#skillExample img')){
      image.src='design/skill/'+lang+'-list-'+image.dataset.mode+'.png';
    }
    document.querySelector<HTMLAnchorElement>('#skillGuide')!.href=
      'https://drlechk.github.io/smartrosary-howto/howto/dashboard-'+lang+'.html#webmcp-skill';
    tab.textContent=words.title;
    heading.textContent=completed?words.success:words.title;
  });
  async function show(success=false){
    if(dialog.open)return;
    completed=success;
    heading.textContent=completed?words.success:words.title;
    dialog.showModal();
    // Only contact GitHub on explicit request. Both download URLs always resolve to latest.
    if(success || version.textContent)return;
    try{
      const response=await fetch('https://api.github.com/repos/drlechk/smartrosary-mcp/releases/latest',
        {credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4500)});
      if(!response.ok)return;
      const {tag_name}=await response.json();
      if(typeof tag_name==='string' && /^v\d+\.\d+\.\d+$/.test(tag_name))version.textContent=tag_name;
    }catch{ /* The release link remains available when the API is offline. */ }
  }
  tab.onclick=()=>show();
  document.getElementById('skillOpen')!.onclick=()=>show();
  // The pinned ESP Web Tools dialog emits "closed" for cancel and error as well.
  // An unknown state must never count as a successful installation.
  document.addEventListener('closed',event=>{
    const installer=event.target as HTMLElement & {_installState?:{state:string}};
    if(installer.localName==='ewt-install-dialog' && installer._installState?.state==='finished'
        && document.querySelector('main[data-new-device][data-setup=review]')){
      queueMicrotask(()=>show(true));
    }
  });
  return tab;
}
