// Keep the installer steps and the illustrated manual aligned across independent releases.
const instructions = {
  "en": {
    "battery": "Install the battery · Waveshare video",
    "title": "Installation guide",
    "prepare": "Choose “Existing device” for updates or “New device” for the first USB installation. Back up your history and settings before reinstalling. On a computer open the installer in Chrome or Edge, select USB and connect the board with a USB data cable. Close other serial tools.",
    "select": "Check the model printed on the board. Under Hardware select",
    "rect": "For the rectangular Waveshare ESP32-S3 Touch AMOLED 1.8, check for V2. Order the version with a case (1.8-EN) and a battery. Choose portrait for an upright display or landscape for a wide one. Changing orientation requires the other firmware.",
    "round": "Use the C3 option for the round ESP32-C3 only. For the round 1.75″ AMOLED select ESP32-S3 Touch AMOLED 1.75.",
    "language": "For a new device, choose “Full installation”. For updates, “Selected components only” is preset with every available component checked. Uncheck anything you want to keep. Choose the device language. To replace intentions, select a package or individual entries. An empty selection preserves installed intentions. Choose the painted or graphic set, or build your own in Wallpaper gallery. Quick Start restores the painted set with five images on C3 or nine on AMOLED, including the four mystery groups. Check the preview. Selecting wallpapers replaces all existing wallpapers.",
    "voice": "Speech requires an installed voice. Choose Chatterbox or OmniVoice, then select the audio language and voice. Preview the recording and wait for the package to load.",
    "example": "The menu and prayer languages are independent. You can keep the menus in English and hear the prayers in Latin.",
    "voiceUpdate": "You can install a missing voice or replace it at any time without reinstalling the firmware. In the web installer, open Bluetooth, then “Upload audio via Bluetooth”. Choose the audio set, language and voice. Click “Connect & Upload”, select your Smart Rosary and approve the transfer on its display. Wait for confirmation.",
    "voiceAction": "Install or change a voice",
    "silent": "The C3 has no speech output. USB installation skips audio on this model.",
    "write": "Select “Erase the entire device before flashing” only for a clean install after a backup. This deletes all device data, including prayer history, settings and intentions. Click Connect & Upload, choose the serial port and check the model and erase option before confirming. With selected components, answer No to keep your choices or Yes for a full installation with erase. Empty flash or a recognized Waveshare V2 demo selects full installation automatically. Confirm only if you want to delete all data. Cancel to stop before writing.",
    "finish": "Keep the cable connected until installation completes. Restart if needed, check the language and connect the app to set the clock. If no port appears, try another data cable or USB port.",
    "update": "Bluetooth is for an existing installation. Select the desired update, choose the correct Smart Rosary and approve access on its display. Install complete wallpaper sets by USB only. This replaces all wallpapers, including personal pictures. For individual pictures such as PMK Düsseldorf, use Bluetooth in the dashboard or the Smart Rosary app. If the Bluetooth firmware upload fails, simply try again. The current firmware stays active until the new version has been fully uploaded and verified."
  },
  "de": {
    "battery": "Akku einbauen · Waveshare-Video",
    "title": "Installationsanleitung",
    "prepare": "Wähle zuerst „Vorhandenes Gerät“ für ein Update oder „Neues Gerät“ für die erste USB-Installation. Sichere vor einer Neuinstallation Verlauf und Einstellungen. Öffne den Installer am Computer in Chrome oder Edge. Wähle USB, verbinde das Gerät mit einem USB-Datenkabel und schließe andere Programme, die den Anschluss verwenden.",
    "select": "Prüfe die Modellbezeichnung auf der Platine. Wähle unter Hardware",
    "rect": "Prüfe beim rechteckigen Waveshare ESP32-S3 Touch AMOLED 1.8 die Kennzeichnung V2. Bestelle die Variante mit Gehäuse (1.8-EN) und Akku. Wähle „portrait“ für Hochformat oder „landscape“ für Querformat. Für einen Wechsel brauchst du die jeweils andere Firmware.",
    "round": "Wähle die C3-Option nur für den runden ESP32-C3. Für das runde 1,75-Zoll-Modell wähle ESP32-S3 Touch AMOLED 1.75.",
    "language": "Für ein neues Gerät wähle „Komplettinstallation“. Für Updates ist „Nur ausgewählte Bereiche“ mit allen verfügbaren Häkchen voreingestellt. Entferne die Häkchen bei allem, was du behalten möchtest. Wähle die Gerätesprache. Um Intentionen zu ersetzen, wähle ein Paket oder einzelne Einträge. Ohne Auswahl bleiben deine Intentionen erhalten. Wähle das malerische oder grafische Paket oder stelle in der Bildergalerie dein eigenes zusammen. Quick Start lädt die malerischen Standardbilder. Auf dem C3 sind es fünf, auf AMOLED neun inklusive der vier Geheimnisgruppen. Prüfe die Vorschau. Bei Auswahl eines Hintergrundpakets werden alle bisherigen Hintergrundbilder ersetzt.",
    "voice": "Für die Sprachausgabe muss eine Stimme installiert sein. Wähle Chatterbox oder OmniVoice und anschließend die Audiosprache und Stimme. Höre dir bei Bedarf eine Probe an und warte, bis das Paket geladen ist.",
    "example": "Menüsprache und Gebetssprache sind unabhängig voneinander. Du kannst zum Beispiel das Menü auf Deutsch nutzen und die Gebete auf Latein hören.",
    "voiceUpdate": "Du kannst eine Stimme jederzeit nachinstallieren oder wechseln. Die Firmware musst du dafür nicht neu installieren. Öffne im Web-Installer unter „Bluetooth“ den Bereich „Audio per Bluetooth hochladen“. Wähle Audioset, Sprache und Stimme. Klicke auf „Verbinden & Hochladen“, wähle deinen Smart Rosary und bestätige den Zugriff auf dem Gerät. Warte auf die Erfolgsmeldung.",
    "voiceAction": "Stimme installieren oder wechseln",
    "silent": "Der C3 hat keine Sprachausgabe. Die USB-Installation überspringt bei diesem Modell die Audiodaten.",
    "write": "Aktiviere „Vor dem Flashen vollständig löschen“ nur für eine Neuinstallation nach der Datensicherung. Dadurch gehen alle Daten auf dem Gerät verloren, auch der Gebetsverlauf, die Einstellungen und die Intentionen. Klicke auf „Verbinden & Hochladen“, wähle den seriellen Anschluss und prüfe Modell und Löschoption vor der Bestätigung. Bei „Nur ausgewählte Bereiche“ behält „Nein“ deine Auswahl. „Ja“ wechselt zur Komplettinstallation mit Löschen. Bei leerem Speicher oder erkannter Waveshare-V2-Demo ist diese bereits vorausgewählt. Bestätige nur, wenn alle Daten gelöscht werden dürfen. Mit „Abbrechen“ wird nichts geschrieben.",
    "finish": "Lass das Kabel bis zur Erfolgsmeldung angeschlossen. Starte das Gerät bei Bedarf neu, prüfe die Sprache und verbinde die App zum Stellen der Uhr. Fehlt der Anschluss, probiere ein anderes Datenkabel oder einen anderen USB-Port.",
    "update": "Bluetooth ist für bereits installierte Geräte gedacht. Wähle das gewünschte Update, dann den passenden Smart Rosary und bestätige den Zugriff auf seinem Display. Ganze Hintergrundpakete installierst du nur per USB. Dabei werden alle Hintergrundbilder ersetzt, auch eigene. Einzelne Bilder wie PMK Düsseldorf überträgst du per Bluetooth mit dem Dashboard oder der Smart Rosary App. Falls der Firmware-Upload per Bluetooth fehlschlägt, versuche es einfach noch einmal. Die bisherige Firmware bleibt aktiv, bis die neue Version vollständig übertragen und geprüft wurde."
  },
  "pl": {
    "battery": "Montaż akumulatora · Film Waveshare",
    "title": "Instrukcja instalacji",
    "prepare": "Na początku wybierz „Używane urządzenie” przy aktualizacji lub „Nowe urządzenie” przy pierwszej instalacji przez USB. Przed ponowną instalacją zapisz kopię historii i ustawień. Na komputerze otwórz instalator w Chrome lub Edge. Wybierz USB, podłącz urządzenie kablem USB do transmisji danych i zamknij inne programy korzystające z portu.",
    "select": "Sprawdź model na płytce. W polu sprzętu wybierz",
    "rect": "Na prostokątnym Waveshare ESP32-S3 Touch AMOLED 1.8 sprawdź oznaczenie V2. Zamów wersję z obudową (1.8-EN) i akumulatorem. Wybierz „portrait” dla układu pionowego lub „landscape” dla poziomego. Zmiana układu wymaga innej wersji oprogramowania.",
    "round": "Opcja C3 jest tylko dla okrągłego ESP32-C3. Dla okrągłego ekranu 1,75″ wybierz ESP32-S3 Touch AMOLED 1.75.",
    "language": "Na nowym urządzeniu wybierz „Pełna instalacja”. Przy aktualizacji domyślnie zaznaczone są wszystkie dostępne elementy w trybie „Tylko wybrane elementy”. Odznacz te, które chcesz zachować. Wybierz język urządzenia. Aby zastąpić intencje, wybierz pakiet lub pojedyncze wpisy. Pusty wybór zachowuje zapisane intencje. Wybierz zestaw malarski lub graficzny albo utwórz własny w galerii tapet. Quick Start przywraca zestaw malarski. C3 ma pięć obrazów, a AMOLED dziewięć, w tym cztery części różańca. Sprawdź podgląd. Instalacja pakietu tapet zastępuje wszystkie zapisane tapety.",
    "voice": "Aby słuchać modlitw, trzeba zainstalować głos. Wybierz Chatterbox lub OmniVoice, a następnie język nagrań i głos. Możesz odsłuchać próbkę. Poczekaj na załadowanie pakietu.",
    "example": "Język menu i język modlitw wybierasz niezależnie. Możesz na przykład korzystać z polskiego menu i słuchać modlitw po łacinie.",
    "voiceUpdate": "Głos możesz doinstalować lub zmienić w dowolnej chwili bez ponownej instalacji oprogramowania. W instalatorze internetowym wybierz Bluetooth i przejdź do sekcji „Wgraj audio przez Bluetooth”. Wybierz zestaw nagrań, język i głos. Kliknij „Połącz i wgraj”, wybierz swój Smart Rosary i zezwól na dostęp na ekranie urządzenia. Poczekaj na potwierdzenie.",
    "voiceAction": "Zainstaluj lub zmień głos",
    "silent": "C3 nie obsługuje mowy. Instalator USB pomija nagrania dla tego modelu.",
    "write": "Wybierz „Wyczyść całą pamięć przed instalacją” tylko przy czystej instalacji po wykonaniu kopii zapasowej. Utracisz wszystkie dane urządzenia, w tym historię modlitwy, ustawienia i intencje. Kliknij „Połącz i wgraj”, wybierz port szeregowy i przed potwierdzeniem sprawdź model i opcję kasowania. Przy wybranych elementach „Nie” zachowuje wybór, a „Tak” oznacza pełną instalację z usunięciem danych. Przy pustej pamięci lub rozpoznanej wersji demonstracyjnej Waveshare V2 instalator sam wybiera pełną instalację. Potwierdź tylko wtedy, gdy chcesz usunąć wszystkie dane. Anulowanie zatrzyma instalację przed zapisem.",
    "finish": "Nie odłączaj kabla do zakończenia instalacji. W razie potrzeby uruchom urządzenie ponownie. Sprawdź język i połącz aplikację, aby ustawić zegar. Jeśli nie ma portu, wypróbuj inny kabel lub port USB.",
    "update": "Bluetooth służy do aktualizacji po instalacji. Wybierz aktualizację i właściwy Smart Rosary, a następnie zezwól na dostęp na ekranie urządzenia. Całe pakiety tapet instaluj tylko przez USB. Zastąpi to wszystkie tapety, również własne. Pojedyncze tapety, np. PMK Düsseldorf, prześlij przez Bluetooth w panelu lub aplikacji Smart Rosary. Jeśli przesyłanie oprogramowania przez Bluetooth się nie powiedzie, spróbuj ponownie. Obecna wersja pozostaje aktywna do czasu przesłania i sprawdzenia całej nowej wersji."
  },
  "fr": {
    "battery": "Installer la batterie · Vidéo Waveshare",
    "title": "Guide d’installation",
    "prepare": "Choisissez « Appareil existant » pour une mise à jour ou « Nouvel appareil » pour une première installation par USB. Sauvegardez l’historique et les réglages avant toute réinstallation. Sur ordinateur, ouvrez l’installateur dans Chrome ou Edge, choisissez USB et branchez un câble USB de données. Fermez les logiciels qui utilisent ce port.",
    "select": "Vérifiez la référence sur la carte. Dans la liste du matériel, choisissez",
    "rect": "Sur le Waveshare ESP32-S3 Touch AMOLED 1.8 rectangulaire, vérifiez la mention V2. Commandez la version avec boîtier (1.8-EN) et batterie. Choisissez « portrait » à la verticale ou « landscape » à l’horizontale. Changer de format nécessite l’autre micrologiciel.",
    "round": "Réservez l’option C3 au modèle rond ESP32-C3. Pour l’écran rond de 1,75″, choisissez ESP32-S3 Touch AMOLED 1.75.",
    "language": "Pour un appareil neuf, choisissez « Installation complète ». Pour les mises à jour, le mode « Éléments sélectionnés uniquement » coche tous les éléments disponibles par défaut. Décochez ceux à conserver. Choisissez la langue de l’appareil. Pour remplacer les intentions, sélectionnez un lot ou des entrées. Sans sélection, vos intentions sont conservées. Choisissez un lot de peintures ou d’illustrations ou créez le vôtre dans la galerie de fonds. Quick Start rétablit les images peintes. Le C3 en propose cinq et les modèles AMOLED neuf, dont les quatre groupes de mystères. Vérifiez l’aperçu. L’installation d’un pack remplace tous les fonds enregistrés.",
    "voice": "Pour écouter les prières, vous devez installer une voix. Choisissez Chatterbox ou OmniVoice, puis la langue audio et la voix. Écoutez un extrait et attendez le chargement du fichier.",
    "example": "La langue des menus et celle des prières sont indépendantes. Vous pouvez garder les menus en français et écouter les prières en latin.",
    "voiceUpdate": "Vous pouvez installer ou remplacer une voix à tout moment sans réinstaller le micrologiciel. Dans l’installateur web, ouvrez Bluetooth, puis « Téléverser l’audio via Bluetooth ». Choisissez le jeu audio, la langue et la voix. Cliquez sur « Connecter et téléverser », sélectionnez votre Smart Rosary et autorisez le transfert sur son écran. Attendez la confirmation.",
    "voiceAction": "Installer ou changer de voix",
    "silent": "Le C3 ne propose pas de synthèse vocale. L’installation USB ignore les données audio de ce modèle.",
    "write": "Cochez « Tout effacer avant l’installation » uniquement pour une installation à neuf après sauvegarde. Toutes les données seront perdues, y compris l’historique de prière, les réglages et les intentions. Cliquez sur « Connecter et téléverser », choisissez le port série et vérifiez le modèle et l’option d’effacement avant de confirmer. Pour les éléments sélectionnés, « Non » conserve le choix et « Oui » lance une installation complète avec effacement. Si la mémoire est vide ou si la démo Waveshare V2 est reconnue, ce mode est présélectionné. Confirmez uniquement pour supprimer toutes les données. Annuler empêche toute écriture.",
    "finish": "Laissez le câble branché jusqu’à la fin. Redémarrez si nécessaire, vérifiez la langue et connectez l’application pour régler l’heure. Si le port manque, essayez un autre câble ou port USB.",
    "update": "Bluetooth sert aux mises à jour après installation. Choisissez la mise à jour et le bon Smart Rosary, puis autorisez l’accès sur son écran. Les packs complets s’installent uniquement par USB. Toutes les images de fond sont remplacées, y compris les images personnelles. Pour une seule image comme PMK Düsseldorf, utilisez le Bluetooth depuis le tableau de bord ou l’application Smart Rosary. Si le transfert du micrologiciel par Bluetooth échoue, réessayez simplement. La version actuelle reste active jusqu’au transfert complet et à la vérification de la nouvelle version."
  },
  "es": {
    "battery": "Instalar la batería · Vídeo de Waveshare",
    "title": "Guía de instalación",
    "prepare": "Elige «Dispositivo existente» para actualizar o «Dispositivo nuevo» para la primera instalación por USB. Guarda una copia del historial y los ajustes antes de reinstalar. Abre el instalador en Chrome o Edge en el ordenador, elige USB y conecta un cable USB de datos. Cierra otros programas que usen el puerto.",
    "select": "Comprueba el modelo de la placa. En la lista de hardware elige",
    "rect": "En el Waveshare ESP32-S3 Touch AMOLED 1.8 rectangular comprueba la marca V2. Pide la versión con carcasa (1.8-EN) y batería. Elige «portrait» en vertical o «landscape» en horizontal. Para cambiar de formato se necesita el otro firmware.",
    "round": "Usa C3 solo para el ESP32-C3 redondo. Para el modelo redondo de 1,75″ elige ESP32-S3 Touch AMOLED 1.75.",
    "language": "En un dispositivo nuevo, elige «Instalación completa». Para actualizar, «Solo elementos seleccionados» incluye todos los elementos disponibles de forma predeterminada. Desmarca los que quieras conservar. Elige el idioma del dispositivo. Para sustituir intenciones, selecciona un paquete o entradas individuales. Si no eliges ninguna, se conservan las guardadas. Elige el paquete pictórico o gráfico o crea uno en la galería de fondos. Quick Start restaura las imágenes pintadas. El C3 incluye cinco y los modelos AMOLED nueve, con los cuatro grupos de misterios. Revisa la vista previa. Instalar un paquete de fondos sustituye todos los fondos guardados.",
    "voice": "Para escuchar las oraciones debes instalar una voz. Elige Chatterbox u OmniVoice y selecciona el idioma del audio y la voz. Puedes escuchar una muestra. Espera a que se cargue el paquete.",
    "example": "El idioma del menú y el de las oraciones se eligen por separado. Puedes usar el menú en español y escuchar las oraciones en latín.",
    "voiceUpdate": "Puedes instalar o cambiar la voz en cualquier momento sin reinstalar el firmware. En el instalador web, abre Bluetooth y busca «Subir audio por Bluetooth». Elige el conjunto de audio, el idioma y la voz. Pulsa «Conectar y subir», selecciona tu Smart Rosary y autoriza el acceso en la pantalla del dispositivo. Espera la confirmación.",
    "voiceAction": "Instalar o cambiar la voz",
    "silent": "El C3 no tiene salida de voz. La instalación USB omite los datos de audio en este modelo.",
    "write": "Marca «Borrar toda la memoria antes de instalar» solo para una instalación limpia tras hacer una copia de seguridad. Se perderán todos los datos, incluidos el historial de oración, los ajustes y las intenciones. Pulsa «Conectar y subir», elige el puerto serie y comprueba el modelo y la opción de borrado antes de confirmar. Con los componentes seleccionados, «No» mantiene la selección y «Sí» elige la instalación completa con borrado. Si la memoria está vacía o se reconoce la demo de Waveshare V2, se preselecciona la instalación completa. Confirma solo si deseas borrar todos los datos. Cancelar evita la escritura.",
    "finish": "Mantén el cable conectado hasta que termine la instalación. Reinicia si hace falta, comprueba el idioma y conecta la aplicación para ajustar la hora. Si no aparece el puerto, prueba otro cable o puerto USB.",
    "update": "Bluetooth permite actualizar un dispositivo ya instalado. Elige la actualización y el Smart Rosary correcto y autoriza el acceso en la pantalla. Los paquetes completos se instalan solo por USB. Se sustituyen todos los fondos, también los personales. Envía imágenes individuales como PMK Düsseldorf por Bluetooth desde el panel o la aplicación Smart Rosary. Si falla la carga del firmware por Bluetooth, vuelve a intentarlo. La versión actual sigue activa hasta que la nueva se haya transferido y verificado por completo."
  },
  "pt": {
    "battery": "Instalar a bateria · Vídeo da Waveshare",
    "title": "Guia de instalação",
    "prepare": "Escolha «Dispositivo existente» para atualizar ou «Novo dispositivo» para a primeira instalação por USB. Guarde uma cópia do histórico e das definições antes de reinstalar. No computador abra o instalador no Chrome ou Edge, escolha USB e ligue um cabo USB de dados. Feche os programas que utilizam a porta.",
    "select": "Confirme o modelo na placa. Na lista de hardware escolha",
    "rect": "No Waveshare ESP32-S3 Touch AMOLED 1.8 retangular confirme a indicação V2. Encomende a versão com caixa (1.8-EN) e bateria. Escolha «portrait» na vertical ou «landscape» na horizontal. Para mudar de formato precisa do outro firmware.",
    "round": "Use C3 apenas para o ESP32-C3 redondo. Para o modelo redondo de 1,75″ escolha ESP32-S3 Touch AMOLED 1.75.",
    "language": "Num dispositivo novo, escolha «Instalação completa». Nas atualizações, «Apenas elementos selecionados» começa com todos os elementos disponíveis marcados. Desmarque os que pretende manter. Escolha o idioma do dispositivo. Para substituir intenções, selecione um pacote ou entradas individuais. Se não selecionar nenhuma, as intenções guardadas são mantidas. Escolhe o pacote de pinturas ou ilustrações ou cria um na galeria de fundos. Quick Start repõe as imagens pintadas. São cinco no C3 e nove nos modelos AMOLED, incluindo os quatro grupos de mistérios. Verifica a pré-visualização. A instalação de um pacote de fundos substitui todos os fundos guardados.",
    "voice": "Para ouvir as orações, é necessário instalar uma voz. Escolha Chatterbox ou OmniVoice e selecione o idioma do áudio e a voz. Pode ouvir uma amostra. Aguarde o carregamento do pacote.",
    "example": "O idioma dos menus e o das orações são independentes. Pode manter os menus em português e ouvir as orações em latim.",
    "voiceUpdate": "Pode instalar ou mudar a voz a qualquer momento sem reinstalar o firmware. No instalador web, abra Bluetooth e procure «Enviar áudio via Bluetooth». Escolha o conjunto de áudio, o idioma e a voz. Prima «Conectar e enviar», selecione o seu Smart Rosary e autorize o acesso no ecrã do dispositivo. Aguarde a confirmação.",
    "voiceAction": "Instalar ou mudar a voz",
    "silent": "O C3 não tem saída de voz. A instalação USB ignora os dados de áudio neste modelo.",
    "write": "Selecione «Apagar toda a memória antes de instalar» apenas para uma instalação de raiz após uma cópia de segurança. Todos os dados serão perdidos, incluindo o histórico de oração, as definições e as intenções. Prima «Conectar e enviar», escolha a porta série e verifique o modelo e a opção de apagar antes de confirmar. Com os componentes selecionados, «Não» mantém a seleção e «Sim» escolhe a instalação completa com apagamento. Se a memória estiver vazia ou a demonstração Waveshare V2 for reconhecida, a instalação completa fica pré-selecionada. Confirme apenas para apagar todos os dados. Cancelar impede a escrita.",
    "finish": "Mantenha o cabo ligado até concluir. Reinicie se necessário, confirme o idioma e ligue a aplicação para acertar o relógio. Se não aparecer a porta, tente outro cabo ou porta USB.",
    "update": "O Bluetooth permite atualizar um dispositivo já instalado. Selecione a atualização e o Smart Rosary correto e autorize o acesso no ecrã. Os pacotes completos instalam-se apenas por USB. Todos os fundos são substituídos, incluindo os pessoais. Transfira imagens individuais como PMK Düsseldorf por Bluetooth no painel ou na aplicação Smart Rosary. Se o envio do firmware por Bluetooth falhar, tente novamente. A versão atual mantém-se ativa até a nova versão ser totalmente transferida e verificada."
  },
  "it": {
    "battery": "Montaggio della batteria · Video Waveshare",
    "title": "Guida all’installazione",
    "prepare": "Scegli «Dispositivo esistente» per aggiornare o «Nuovo dispositivo» per la prima installazione via USB. Prima di reinstallare salva cronologia e impostazioni. Sul computer apri il programma in Chrome o Edge, scegli USB e collega un cavo USB dati. Chiudi gli altri programmi che usano la porta.",
    "select": "Controlla il modello sulla scheda. Nell’elenco dell’hardware scegli",
    "rect": "Sul Waveshare ESP32-S3 Touch AMOLED 1.8 rettangolare verifica la sigla V2. Ordina la versione con custodia (1.8-EN) e batteria. Scegli «portrait» in verticale o «landscape» in orizzontale. Per cambiare orientamento serve l’altro firmware.",
    "round": "Usa C3 solo per il modello rotondo ESP32-C3. Per il modello rotondo da 1,75″ scegli ESP32-S3 Touch AMOLED 1.75.",
    "language": "Per un dispositivo nuovo scegli «Installazione completa». Per gli aggiornamenti, «Solo elementi selezionati» include inizialmente tutti gli elementi disponibili. Deseleziona quelli da conservare. Scegli la lingua del dispositivo. Per sostituire le intenzioni, seleziona un pacchetto o singole voci. Senza selezione, le intenzioni restano invariate. Scegli il pacchetto pittorico o grafico o creane uno nella galleria sfondi. Quick Start ripristina le immagini dipinte. Sono cinque sul C3 e nove sui modelli AMOLED, compresi i quattro gruppi di misteri. Controlla l’anteprima. Installare un pacchetto di sfondi sostituisce tutti gli sfondi salvati.",
    "voice": "Per ascoltare le preghiere devi installare una voce. Scegli Chatterbox o OmniVoice, poi la lingua dell’audio e la voce. Puoi ascoltare un esempio. Attendi il caricamento del pacchetto.",
    "example": "La lingua dei menu e quella delle preghiere sono indipendenti. Puoi usare i menu in italiano e ascoltare le preghiere in latino.",
    "voiceUpdate": "Puoi installare o cambiare la voce in qualsiasi momento senza reinstallare il firmware. Nel programma di installazione web apri Bluetooth, poi «Carica audio via Bluetooth». Scegli il set audio, la lingua e la voce. Premi «Connetti e carica», seleziona il tuo Smart Rosary e autorizza l’accesso sullo schermo del dispositivo. Attendi la conferma.",
    "voiceAction": "Installa o cambia voce",
    "silent": "Il C3 non ha uscita vocale. L’installazione USB salta i dati audio su questo modello.",
    "write": "Seleziona «Cancella tutta la memoria prima di installare» solo per un’installazione pulita dopo il backup. Perderai tutti i dati, compresi la cronologia delle preghiere, le impostazioni e le intenzioni. Premi «Connetti e carica», scegli la porta seriale e verifica il modello e l’opzione di cancellazione prima di confermare. Con i componenti selezionati, «No» mantiene la scelta e «Sì» seleziona l’installazione completa con cancellazione. Se la memoria è vuota o viene riconosciuta la demo Waveshare V2, l’installazione completa è preselezionata. Conferma solo per eliminare tutti i dati. Annulla per interrompere prima della scrittura.",
    "finish": "Lascia collegato il cavo fino al termine. Riavvia se necessario, verifica la lingua e collega l’app per regolare l’ora. Se la porta non appare, prova un altro cavo o un’altra porta USB.",
    "update": "Bluetooth serve per aggiornare un dispositivo già configurato. Scegli l’aggiornamento e lo Smart Rosary corretto, poi autorizza l’accesso sullo schermo. I pacchetti completi si installano solo tramite USB. Tutti gli sfondi vengono sostituiti, anche quelli personali. Invia singole immagini come PMK Düsseldorf tramite Bluetooth dalla dashboard o dall’app Smart Rosary. Se il trasferimento del firmware via Bluetooth non riesce, riprova. La versione attuale resta attiva fino al trasferimento completo e alla verifica della nuova versione."
  }
} as const;

export function installation(language:string, id:string, name:string) {
  const t=instructions[language as keyof typeof instructions] ?? instructions.en;
  const rectangular=id.startsWith('esp32-s3-touch-amoled-1-8-');
  const audio=id!=='esp32-c3-01';
  return {
    title:t.title,
    battery:rectangular ? {label:t.battery, href:'https://www.youtube.com/watch?v=QyjqcGFo9sU'} : null,
    voice:audio ? {example:t.example, update:t.voiceUpdate, action:t.voiceAction} : null,
    steps:[
      t.prepare,
      t.select+' '+name+'. '+(rectangular?t.rect:t.round),
      t.language,
      audio ? t.voice+' '+t.example : t.silent,
      t.write,
      t.finish
    ],
    update:t.update
  };
}
