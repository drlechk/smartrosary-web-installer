# SmartRosary Web Installer

[Visit installer website](https://drlechk.github.io/smartrosary-web-installer/)

<a href="https://buymeacoffee.com/drlechk"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy me a coffee" width="180"></a>


## Android Companion package index

The build exports `dist/usb-install.json` for the separate Android new-device
wizard. Only rectangular 1.8 V2 portrait and landscape packages are indexed.
The index contains SHA-256 digests, byte lengths and compressed preferences
from the same factory defaults as this installer. Refresh the APK fallback
at `android/app/src/main/assets/usb-install.json` after rebuilding the
installer. Deploy the index and its referenced files together. The browser
installer still offers its full model selection. Companion 1.0.62 also
uses the index to verify all eight cached languages on Android and iOS.

The Smart Rosary logo opens the [product home page](https://drlechk.github.io/smartrosary/).

Links from Smart Rosary pass the interface language in `?lang=`. Transfer progress runs along the header edge. The current device and status are shown below the installation options.

## Hardware detection

Bluetooth assumes **ESP32-C3** (`esp32-c3-01`) when device settings are empty,
unavailable, missing a hardware ID, or report an unrecognized ID. Firmware
updates then use the C3 image. Recognized S3 hardware keeps its specific image;
audio uploads still require a recognized S3 AMOLED ID and its audio characteristic.
The USB tab defaults to the Waveshare ESP32-S3 Touch AMOLED 1.8 V2 portrait build. Check the board and orientation before flashing. Use `?device=<firmware-id>#installation` for the expanded installation guide or `#otaFwBox` for Bluetooth. Only listed USB targets can be selected by a link. The USB selection never replaces Bluetooth identification.

## Wallpaper packages

A full USB installation includes five images on C3 and nine on AMOLED in either style. Painted is the default. Firmware v1.77 selects the matching Joyful, Luminous, Sorrowful or Glorious wallpaper on AMOLED when available. Personal choices take priority.
The Painted and Graphic checkboxes filter the gallery. Leave both checked to see both styles. Filtering preserves your package selection. Under Mary, choose from 55 pilgrimage sites including Aparecida, Kibeho, La Vang, Licheń and Sydney. Under Saints, look for St. Thomas Aquinas, St. Edith Stein or St. Pier Giorgio Frassati. The catalog supplies translated names and categories. The Saints category includes both portraits of St. Maximilian Kolbe and separate images of St. Jacinta Marto, St. Francisco Marto and Bl. Chiara Luce Badano. Choose up to five on C3 or ten on AMOLED, consistent with the management clients. Quick Start restores the painted defaults for the selected model. Applying the selection prepares a local LittleFS image. Only the USB install button writes to the device.
All packages replace the entire wallpaper partition. Each hardware directory
under `wallpaper/` contains the painted `littlefs.bin` and the alternative
`graphic.bin`. The preview strip and zoom dialog use the original full-color
PNGs. Quick Start uses locally bundled previews. Use × to remove a picture from the USB selection and + to fill a free slot. Custom packages use the motif ID as the filename, with `-g` for the graphic style. Fixed packages keep their factory filenames. An empty selection cannot overwrite the wallpaper partition. Opening the custom gallery fetches
the two manifests from [smartrosary-wallpaper](https://github.com/drlechk/smartrosary-wallpaper).
The browser loads PNGs for the selected screen size as needed. If the gallery is
unavailable, the fixed painted and graphic packages remain selectable.
Only the device uses RGB565. The build extracts the native LVGL files
for validation. Keep all eight filesystems in sync with firmware and the
gallery PNGs.

Complete packages are installed over USB only. Back up personal images before
flashing, even if a full device erase is disabled. To add an individual image
over Bluetooth, use the [dashboard wallpaper panel](https://drlechk.github.io/smartrosary-dashboard/#wpTitle)
or the [Smart Rosary app](https://drlechk.github.io/smartrosary/app.html).
PMK Düsseldorf is available separately in the preset catalog.

## Guided setup

After **New device**, choose the computer guide, direct form or **Install via USB on Android**.
The Android instructions also open with \`?setup=android\`. Use Companion 1.0.59+
with a USB host phone, data cable and the rectangular 1.8 V2. Download before
connecting. Initial setup erases internal data after confirmation. Use Connections
for existing devices. The Android instructions never request a browser port.
The guide uses the same full USB manifest and final erase confirmation as the
direct form. It starts with a computer and data cable check. On phones and
tablets only the computer route stops there. Choose the 1.8 V2 portrait firmware
(default) or landscape. **I have a different Rosary** reveals the two round
test models, which are not publicly distributed. The C3 skips audio.
Choose menu language, optional intentions, voice and wallpapers, then review
the settings and erase warning. Only the final USB control opens a port.
The audio build copies 020, 030 and 040 from each pinned voice folder beside
its binary for on-demand samples. No additional device storage is required.

## USB storage

Before either USB or Bluetooth is shown, choose **Existing device** to open Bluetooth updates or **New device** for **Full installation** over USB. For a wired update, switch to **USB**. It starts with **Selected components only**. Use **Back** beside USB to change the initial choice. This clears the erase checkbox and keeps the selected hardware. Only existing devices offer Bluetooth. New devices stay on USB even with a Bluetooth deep link. The guide follows the initial choice. Neither choice starts a transfer or authorizes erasing the device. Choose the exact model and orientation. All supported components start checked. Intentions are written only after selecting at least one entry or package. Select any combination of firmware, device language, intentions, wallpapers and (on S3) audio. Selected data images replace the entire corresponding partition. Leave a component unchecked to preserve its contents. Partial mode disables full erase and never writes bootloader, partition table, OTA selection records, history or preferences.

When the browser asks for a serial port, choose the rosary. The native USB port often appears as `USB JTAG/serial debug unit`. Examples include `COM3` on Windows, `cu.usbmodem…` on macOS and `/dev/ttyACM0` on Linux. A USB-to-UART adapter can appear as `/dev/ttyUSB0`. Before flashing, identify the port by unplugging and reconnecting the board. Never disconnect during a write. See [Espressif’s connection guide](https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/get-started/establish-serial-connection.html).

Before writing, the pinned dialog checks the device partition table against the shipped layout and validates all image sizes. Firmware updates follow the latest valid ESP-IDF OTA sequence and write the selected application slot in place. Keep USB connected throughout. If interrupted, retry via USB. Bluetooth firmware transfers use the other slot and activate the new image only after successful verification.

When changing the layout or ESP Web Tools, review `vendor/esp-web-tools/smartrosary-usb.js`, its import before the erase step, the table checksums and the serial stub’s trailing MD5 frame. Test partial updates after both USB and Bluetooth firmware installs.

Only **New device** preselects full erase and displays the data loss warning. You can uncheck it. Changing the model, language or wallpaper preserves your choice during new-device setup. Going back, switching to selected components or closing the install dialog clears it. Review the final action before confirming. Confirming a full erase deletes the firmware and all user data, including history, settings and intentions. Back up the device first. Even without a full erase, installation writes the selected partitions.

The pinned ESP Web Tools 10.1.0 dialog in `vendor/esp-web-tools/` reads the boolean `smartrosary_erase` in the generated manifest for the non-Improv USB flow. Keep `new_install_prompt_erase` true as a fallback for upstream clients. Setting that flag to false can trigger automatic erase. When updating ESP Web Tools, verify both choices and cancellation before publishing.

## Factory settings for USB installations

Edit [factory-defaults.json](factory-defaults.json) to set initial device preferences.
The installer reads this file before a confirmed full erase and builds a 20 KiB
NVS v2 image in the browser. Review the JSON change and run `npm run build && npm test`.
Publish the installer to apply it to future installations. Firmware 1.84 already
reads these preferences. No firmware, language or partition-table rebuild is needed.

Settings are merged in this order, with later values taking precedence.

1. `common` applies to every model.
2. `amoled` applies to all S3 devices.
3. `rectangular` applies to both S3 1.8 layouts.
4. `models[hardwareId]` overrides any supported setting for that model.

For example, set `"afeed-vol": 20` in `amoled` for 20% feedback volume, or
`"usb-off": false` under `models.esp32-s3-touch-amoled-1-8-portrait` to stay
on after unplugging just that model. Remove a key from all applicable levels
to use the compiled firmware fallback. The validation rules and supported
keys are in [factory-defaults.js](factory-defaults.js). Missing or invalid
profile files and layout mismatches abort preparation before erasing.

A partial update, a full installation without erase and Bluetooth updates
leave `nvsprefs` alone. This partition also holds statistics and prayer progress.
Never use a factory image as a settings update on a used device.

To export a profile offline, run
`node scripts/export-preferences.mjs esp32-01 /tmp/nvsprefs-esp32-01.bin`.
This optional tool creates a new file without flashing. The legacy ESP32-01
has no USB installer entry. The four public USB targets use the browser flow.

## Intentions selection

Use Back and Next at the top edges of guided setup. Each + in the gallery tray represents one unused slot on the selected model.

In guided USB setup, choose the device language, sound themes, spoken
language and voice, then wallpapers. Optional intentions are the last choice
before the summary. The C3 skips both audio steps.

Choose a language to see the matching intentions from the
[published catalog](https://drlechk.github.io/smartrosary-intentions/intentions-data.json).
They appear beside the language selector on desktop and below it on narrow
screens. You can select multiple packages and individual intentions. Changing
the language clears this selection.

Both USB and Bluetooth encode the selected entries locally. The pinned submodule provides
the local fallback and standalone binary downloads. Retry appears if both sources fail.
USB can still install firmware without optional intentions.

Selected items are combined in catalog order, preserving each package's entry
order and text, into one 20,480-byte NVS V2 intentions partition. A package checkbox
includes all its entries. Nothing is selected by default. Both pickers are
collapsed on page load; click or tap the summary to expand or collapse the
checkboxes. The summary keeps the selection count or validation message visible
when collapsed. Selections are preserved when the picker is closed. The UI blocks
selections exceeding 32 entries or partition capacity.
Overlapping packages preserve their entries; only repeated item IDs are deduplicated.

USB includes the generated image at the selected hardware's intentions offset.
Current BLE firmware receives the same combined model through intention-entry
record writes, preserving installed intentions and checking available slots first.
Package uploads stop on legacy BLE firmware without record writes.
Opt in to calendar dates for monthly packages over Bluetooth or during
a factory installation. A USB update without erase merges intentions
and leaves the live preferences partition, including the schedule, intact.

`intentions-nvs.js` retains the installer parser and adapts the encoder from
`smartrosary-intentions-editor/nvs.js`, adding a strict partition-capacity guard.
Published `intentions/*.bin` files and their manifest remain available for existing
consumers; the picker reads the generated local JSON catalog.

Build the site first using the commands below, then run regression checks with:

```sh
node --test tests/*.test.mjs
```

Serve `dist/` over HTTP on localhost for manual UI checks. Verify selecting
and clearing multiple items in each picker, changing USB hardware, retrying a
failed catalog load, and uploading through USB/current BLE/legacy BLE on hardware.

## Audio sets

The [Bluetooth audio panel](https://drlechk.github.io/smartrosary-web-installer/#otaAudioBox) installs or replaces the voice independently of the menu language. The installation guide describes this for audio-capable models. Keep its steps aligned with the device manual.

USB and Bluetooth audio pickers offer **Chatterbox** and **OmniVoice**. Switching
sets preserves the language and speaker when available and synchronizes both
pickers. USB regenerates its install manifest on either picker's selection change.
Audio is included only for S3 AMOLED targets; BLE still requires recognized S3
hardware and its audio-upload characteristic.

USB and Bluetooth start with OmniVoice selected. Users can switch to Chatterbox.

Packages live under `audio/chatterbox/<language>-<speaker>/audio-rosary.bin` and
`audio/omnivoice/<language>-<speaker>/audio-rosary.bin`. Each backend has 16
packages (eight languages, two speakers), each containing 42 clips. All binaries
are `0x134000` bytes for the existing S3 partition at `0xD3F000`.

`audio/manifest.json` retains the v1 format and original Chatterbox IDs. OmniVoice
IDs append `-omnivoice`; entries also carry `backend`, `speakerId`, and `sha256`.
Mobile consumers can continue using item IDs and paths. The old flat binary URLs
have moved; deploy the updated manifest and backend folders together.

The site build runs `build_audiofs.py` from the pinned `smartrosary-audio`
submodule for every configured voice and writes the audio manifest automatically. OmniVoice
generation and preview clips now default to the same 32 kbit/s mono 24 kHz
encoding as device packages. Matching source files are packaged unchanged;
older or custom inputs are normalized in temporary copies. Keep package
versions aligned with that repository's `audio-package.json`.

### Sound selection

The USB and Bluetooth audio panels share a selection. The manifest supplies
localized names, default IDs 0/1/2, SHA-256 digests and each voice’s free
LittleFS block budget after reserving two blocks. For custom selections the
browser modifies a private copy of the selected voice image, checks the
available space and replaces only the tone files. The transferred image
replaces the full audio partition, including previous custom selections.
Firmware-only updates preserve the audio image. The partition table is unchanged.

On phones, New device offers the computer instructions and the Android app guide. Back returns to the device choice. The firmware changelog starts closed.

## Build from content submodules

The installer pins three independent repositories under `sources/`:

- `smartrosary-language`: canonical language fixtures.
- `smartrosary-intentions`: single intentions, packages, and catalog generator.
- `smartrosary-audio`: existing Chatterbox/OmniVoice MP3s and LittleFS packager.

Generated `audio/`, `lang/`, and `intentions/` assets are no longer tracked in
this repository. The build writes them to `dist/`, preserving their published
URLs and manifest formats for the installer and mobile app. Firmware and
wallpaper artifacts retain their existing publication workflow. TTS services
are not needed to package the committed MP3s.

Install Node.js 22+, Python 3.12, and ffmpeg (including ffprobe). On macOS,
`brew install ffmpeg` supplies the audio tools. Then, from this repository:

```sh
git submodule update --init
python3 -m venv .venv
.venv/bin/python -m pip install -r scripts/requirements-build.txt
npm ci
PYTHON=.venv/bin/python npm run build
npm test
python3 -m http.server 8080 --directory dist
```

Only the three direct submodules are required; the audio repository's nested
language submodule is not needed for packaging existing MP3s. The build requires
clean submodule checkouts matching the pins staged in the installer index. It
validates language CRCs and all text, intention package round trips, audio image
sizes and embedded file lists/metadata, and publishes the exact source commits
in `content-sources.json`. Tests also verify every audio manifest checksum and
preservation of the previous complete site after a failed build.

The language codec is vendored for build use from the language editor; its
source commit and license are recorded in [scripts/vendor/README.md](scripts/vendor/README.md).
The intentions builder uses the installer's existing NVS codec. Source
checkouts and build tooling are excluded from the deployed site.

### Publish a content update

First commit and push the intended changes in the source repository. Then
update only the relevant installer submodule (audio shown here):

```sh
git submodule update --remote sources/smartrosary-audio
git diff --submodule=log
git add sources/smartrosary-audio
npm ci
PYTHON=.venv/bin/python npm run build
npm test
```

Commit and push the reviewed installer pin update to deploy. Use the language
or intentions submodule path for those content updates. CI checks out the
recorded commits, builds all content, runs the tests, and deploys `dist/`.
Source repository pushes alone do not update the installer. Reverting a pin
and rebuilding restores that content revision; there is no manual binary copy
or generated binary commit step.

## Web release

Use Node.js 22 or newer and npm. Initialize the existing pinned submodules and install the documented Python and FFmpeg prerequisites first. Use `PYTHON=.venv/bin/python npm run build` when using a virtual environment.

```sh
npm ci
npm run build
npm test
python3 -m http.server 8080 --directory dist
```

Edit the TypeScript in `src/` and run `npm run compile` to refresh the checked-in browser entry for direct source hosting. The build checks that it matches and stages only public assets in `dist/`. The workflow runs on main pushes, v-prefixed tags, published releases and manual dispatch. GitHub Pages publishes the generated site.

## License and credits

Credit **SmartRosary and its contributors**. Noncommercial forks and changes are permitted with attribution. See [LICENSE](LICENSE) and [third-party credits and dependencies](README-LICENSES.md).

## Page header

The Marian emblem stays the same for every device and connection state. The USB illustration and wallpaper previews remain in their installation panels.

### Gallery assets

Keep only the Quick Start previews in `wallpaper/gallery`. Update them alongside the matching fixed packages. Add custom images and categories in the wallpaper repository alone. Mystery IDs are joyful, luminous, sorrowful and glorious. Check that the generated USB manifest has exactly one wallpaper partition at the selected board offset. The custom package uses a local Blob URL.

The browser packer uses littlefs 2.11. See [the littlefs license](vendor/littlefs/LICENSE.md). To rebuild the bundled WebAssembly module, install Emscripten and run `sh scripts/build-wallpaper-fs.sh /path/to/littlefs` from the installer root. Normal web builds use the checked-in module.

### First use over USB

After connecting to the ESP bootloader and before downloading the selected parts, the installer checks for erased flash or a known Waveshare 1.8 V2 demo. It checks the partition table, bootloader and all eight MiB of the factory app against the [manufacturer images](https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-1.8/tree/01fd3200370a4417b257e8a4c185a04ef931342a/firmware). A demo identifies software, not ownership or previous usage. A blank device must read as erased throughout the model's expected flash range. A matching device switches to full installation with erase, subject to a separate confirmation that all data will be lost. Cancelling stops the operation without writing. Unknown layouts never trigger automatic erase. For other factory versions choose a full installation manually.

For other devices in selected-component mode, the installer asks whether this is a new rosary. Keep the selection to run the existing partition checks, choose a full installation and explicitly confirm erasure, or cancel without writing.

### Smart Rosary 2.34

The Rosary confirms written firmware blocks over Wi-Fi and shows an error after an interruption. From 2.34, the rectangular 1.8-inch models support firmware-only USB updates with Android, Dashboard and Desktop. Earlier firmware needs a wireless update first.
Language 1.57 and the partition layout remain unchanged.

[Download the five OTA images](firmware/SmartRosary-v2.34-OTA.zip).

### Smart Rosary 2.33

The four opening beads follow the spacing of the outer loop. A larger cross with gently rounded corners sits just above the first bead, without rays. The Peace Chaplet keeps its single opening bead. Language 1.57 and the partition layout are unchanged.

[Download the five OTA images](firmware/SmartRosary-v2.33-OTA.zip).

### Smart Rosary 2.32

The encrypted Wi-Fi socket sends short confirmations immediately and
retains Bluetooth authorization at its existing interval. Companion
1.0.65 can send up to four full blocks per group. Every block still
requires a verified flash write. The firmware-only update keeps the
existing partition layout, wallpaper and language packs.

[Download the five OTA images](firmware/SmartRosary-v2.32-OTA.zip).

### Smart Rosary 2.31

The active bead has a centered white ring on round and rectangular screens.
The cross and beads have a flat finish. Language 1.57 and the partition layout are unchanged.
[Download the five OTA images](firmware/SmartRosary-v2.31-OTA.zip).

### Smart Rosary 2.3 (firmware 2.30)

The current bead is solid white. Large beads use a contrasting color. Pull down from the top grip for brightness, wallpapers and available audio or vibration controls. Swipe to navigate. Arrows mark destinations. The lowest display setting keeps the backlight at 10%. The C3 gallery can show four 56 × 56 previews at once.

[Download the five OTA images](firmware/SmartRosary-v2.30-OTA.zip).

### Firmware 2.23

[Download the five OTA images](firmware/SmartRosary-v2.23-OTA.zip).
Back up your data and select only the firmware for your model and orientation.
The app waits for the hotspot and DHCP to be ready. Update Smart Rosary
for Home Assistant to 0.2.6 or later to connect the app during a paired
read. The C3 keeps one Bluetooth connection without Wi-Fi. Partition
layouts and language pack 1.57 remain unchanged.

### Firmware 2.22

[Download the five OTA images](firmware/SmartRosary-v2.22-OTA.zip).
Back up intentions and settings together. Choose a firmware-only update
for your board and orientation to keep the current list and schedule.
The first boot assigns an ID to each intention and adopts its existing plan.
Check the plans after migration, as previous mistakes cannot be detected.
A deleted intention no longer leaves its plan behind for a new one.
Replacing the entire intentions partition via USB creates new IDs.
The partition layout and language pack 1.57 remain unchanged.

### Firmware 2.21

[Download the five OTA images](firmware/SmartRosary-v2.21-OTA.zip).
A short press now advances prayer while Home Assistant connects or reads
over Bluetooth. Long presses and remote input remain blocked for the first
five seconds of a connection. The partition layout and language pack 1.57
are unchanged. Select the image for your exact board and orientation.

### Firmware 2.20

[Download the five OTA images](firmware/SmartRosary-v2.20-OTA.zip).
On supported models the Dashboard, Companion from 1.0.60 and the manual
File Manager use rosary-xxxx. Refresh the Dashboard before updating.
Keep Bluetooth active for encrypted management and updates. Only the
manual File Manager uses a PIN. The C3 still uses Bluetooth. The layout
and language partitions do not change.

### Firmware 2.19

[Download the five OTA images](firmware/SmartRosary-v2.19-OTA.zip).
After installing, approve Bluetooth in the Dashboard. On supported models
select Manage over Wi-Fi and join rosary-update-xxxx without a password.
Keep Bluetooth active and confirm the network in the Dashboard. C3 stays
on Bluetooth. From 2.18 the partition layout and language remain unchanged.

### Firmware 2.18

On the rectangular 1.8-inch model, USB next to Wi-Fi turns gold for a data connection and stays grey when unplugged or only charging. The microSD icon is white when the card is ready and grey otherwise.

[Download the five OTA images](firmware/SmartRosary-v2.18-OTA.zip).
Use the exact model and orientation. The partition layout and language pack remain unchanged.

### Firmware 2.17

On ESP32-C3, switch vibration on or off directly in Settings or on the main menu tile.

[Download the five OTA images](firmware/SmartRosary-v2.17-OTA.zip).
Use the exact model and orientation. The partition layout and language pack remain unchanged.

### Firmware 2.16

On rectangular AMOLED devices the SD mystery pack now shows an opening picture for each group until the first decade begins. Install the same style again to add the four pictures. Existing 20-picture packs still work.

[Download the five OTA images](firmware/SmartRosary-v2.16-OTA.zip).
Use the exact model and orientation. The partition layout and language pack remain unchanged.

### Firmware 2.15

New end dates are inclusive through 23:59:59 UTC. The filter only affects
selection on the rosary. Expired records remain labeled and editable in
Companion 1.0.56, Dashboard and the editor. Older timestamps stay unchanged.
Use a firmware-only update for your model. Language 1.57 is unchanged.

[Download the five OTA images](firmware/SmartRosary-v2.15-OTA.zip).

### Firmware 2.14

Add an optional end date from Companion 1.0.55, Dashboard or the intentions
editor. A new date turns on Hide expired intentions. Turn the filter off in
Settings or the editor to see or extend expired entries. Existing entries
remain visible without a deadline. The end day begins at 00:00 UTC.
Language 1.57 includes the new label. Older packs use the built-in label.
Choose a firmware-only update for the matching board. No erase is required.

[Download the five OTA images](firmware/SmartRosary-v2.14-OTA.zip).

### Firmware 2.13

[Download the five OTA images](firmware/SmartRosary-v2.13-OTA.zip).
Open Settings → Date & time format and tap the preferred clock (24 h or
12 h) and date order (31.12. or 12/31). Date & time now only sets the
clock and calendar. The update preserves existing choices and works with
older language packs. Language 1.56 supplies all eight translated titles.
Back up the device and choose the matching board and orientation.
Updating from 2.12 requires no erase or partition changes.

### Firmware 2.12

[Download the five OTA images](firmware/SmartRosary-v2.12-OTA.zip).
Menus, thumbnails and prayer intentions use a black backdrop on all devices.
Colored cards and prayer wallpapers keep their colors. Back up the device
and select the exact board and orientation. Updating from 2.11 requires
no erase, partition changes or new language files.

### Firmware 2.11

Use an existing update method to install 2.11. Compatible ESP32 and S3
devices then offer Dashboard Wi-Fi uploads after Bluetooth approval.
Download the selected package before joining the temporary network.
Keep Bluetooth connected. The C3 retains Bluetooth and USB. Language
pack 1.55, the partition map and the factory wallpaper sets are unchanged.

### Firmware 2.10

The history axis marks hours, days or months. Use the up arrow to return.
Choose 12 or 24 hours and DD.MM.YYYY or MM/DD/YYYY on the device, in
Dashboard or in Companion 1.0.53. Language pack 1.55 adds the new labels.
Older partitions use built-in translations. The partition layout is unchanged.

### Firmware 2.09

Enable prayer wallpaper switching and tap the thumbnail in the intention
schedule in Dashboard or Companion 1.0.52. Use an installed picture or, on
supported models, a microSD image. Automatic uses the mystery picture first
and then the usual background. A scrollbar appears when the list overflows.

Upgrading from 2.08 requires just the matching firmware image. The partition
layout, factory content and language pack 1.54 stay unchanged.

### Firmware 2.08

The larger calibration controls place Cancel between Start and Reset.
Reset still requires confirmation. On the rectangular S3, Card info and
Backup have separate rows. The progress bar follows writing and verification.
Card info counts all completed backup files. The restore list shows the
twelve most recent entries.

The partition layout and language pack 1.54 are unchanged. Updating from
2.07 only requires the firmware image for your board and orientation.

### Firmware 2.07

On a rectangular S3, open Settings → SD card → Backup. Confirm a save
or restore on the device. Protect the card because the archives are
unencrypted. They include preferences, statistics, history, intentions,
schedules and personal internal pictures. Gallery templates, audio and
files already on the card are excluded. Restore on the same display
orientation. Keep a second copy off the card.

S3 diagnostics estimate charge cycles from observed charging since the
update. The C3 rechecks USB power when switching to battery operation.
All five images retain the existing partition map and language pack 1.54.
Use the firmware for your board and orientation. No full erase is needed.

### Firmware 2.06

Open Intention in Prayers to read the full text before praying. On S3 audio
devices, use the Dashboard file browser to check installed voices and sounds.
For a separate Bluetooth sound transfer, select one to three sounds, press OK and then
Connect & Upload. A Bluetooth voice pack restores the included default tones.

### Firmware 2.05

A thin scrollbar on the intention reader shows when the text extends beyond the
screen. Swipe up to continue reading. A firmware-only update is sufficient.

### Firmware 2.04

On an existing S3 AMOLED (1.75, 1.8 portrait or landscape), open the dedicated
status and notification sounds card under Bluetooth. For USB, open the sound
selection under Audio and use **Transfer sounds only**. Preview and select
one to three themes. Upload the complete selection and approve on the device.
Only internal themes are replaced. There is no voice transfer, raw USB flashing
or SD change. A later full voice installation includes its own tone selection.
Wait for confirmation before disconnecting. If power fails during the file
write, check the themes and repeat the upload. The older ESP32 and ESP32-C3
share the version number and have no audio update action.

### Firmware 2.03

Use the USB dashboard on ESP32-S3. The C3 uses Bluetooth. The rectangular
devices show progress and errors while preparing the SD card.

When updating intentions without a full erase, USB checks and merges the
existing list before writing. Existing slots keep their order and the device
keeps their start dates, mysteries, parts and automatic scheduling. Identical
prayers are skipped. Changed wording is appended to preserve personal edits.
If the data cannot be verified or the result exceeds 32 entries or 20 KiB,
nothing is written. Current Bluetooth firmware appends entries. Older firmware
may offer a separate, explicitly confirmed replacement. A full erase resets
everything, including the schedule. Back up the device before flashing.

### Firmware 2.02

Audio devices use previous and next keys in the sound theme picker. The 1.8-inch
models show SD usage and file counts with larger controls. With USB-C facing
right and the screen facing you, the longer lower slot on the left takes the
microSD card. The landscape build now accepts 448 × 368 (.srl) pictures.
If you uploaded portrait files in an older landscape build, keep the card and
install the landscape pictures. A full erase is unnecessary.

### Firmware 2.01

USB and Bluetooth install the matching intention layout from the pinned catalog.
The two 1.8-inch AMOLED variants support the optional 20-image mystery pack.
Use Companion 1.0.49 or File Manager with an initialized microSD card.
The firmware installer leaves the card unchanged.

### Firmware 2.0

The installer supplies four USB profiles and language pack 1.54. The OTA
archive includes the classic ESP32 as a fifth target. Use the exact matching
image. Existing devices can keep their partition map and content. Back up
before updating. The final guided step links rectangular users to the
microSD instructions. Installing the card is optional and separate from USB setup.

### Firmware 1.84

Choose Intention (Auto) to use the scheduled prayer. On rectangular AMOLED devices the dashboard offers a USB disconnect power-off setting, enabled by default. The battery-only shutdown configuration has also changed. Use a firmware-only update to preserve your settings, audio and wallpapers.

### Firmware 1.83 and guided setup

The startup landscape, Marian mark, wordmark and running version are built into each firmware. The horizontal layout leaves space above the cross. Compatible clients can request on-device confirmation of a completed restore. A firmware-only update leaves installed pictures and audio untouched.

The same four USB profiles and partition offsets apply. The fifth, classic
ESP32 binary is included in the OTA archive only. In Auto mode a rectangular
device can rotate by 180 degrees within the installed layout. Switching
between portrait and landscape requires the other firmware.

The display language covers menus, prayer names and mysteries. The spoken
language is independent. Spiritual adoption is optional in all eight device
languages. Leaving the list empty adds no intention data. Full erase still
removes all previous data. A plus sign opens the gallery for a free slot.
The default AMOLED selection occupies nine of ten slots and the C3 uses five.

Listen to each sound theme before installation. The standard audio package
contains Chapel bell, Olive wood and Evening light. Select one to three themes before choosing the voice. Deselect a theme to make room for a different one. To add sounds after an
OTA update, install audio separately via USB or Bluetooth.

## Optional AI downloads

The separate skill panel links to the [MCP releases](https://github.com/drlechk/smartrosary-mcp/releases/latest). Explicit opening checks the current version. The guided computer flow offers the same links after ESP Web Tools closes with a finished installation. Check the pinned dialog's `_installState.state` on upgrades. Android handoff, direct USB, Bluetooth, cancellation and errors do not trigger this prompt. The offer never starts a download or pairs a device.
