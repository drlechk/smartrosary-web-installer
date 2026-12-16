# Credits and dependencies

Credit **SmartRosary and its contributors** when using this project.
The [SmartRosary Noncommercial Attribution License 1.0](LICENSE) permits noncommercial use, forks, modification and sharing with attribution. Keep the notices and mark changes. Commercial use is prohibited.

## Components and external services

The decorative device view comes from the SmartRosary mockup and its Fátima wallpaper. The USB illustration uses the [portrait screen](https://github.com/drlechk/smartrosary-howto/blob/main/howto/screens/de/portrait/rosary.webp) and adapts the charging lesson’s case and cable from SmartRosary How-to.

- [ESP Web Tools](https://github.com/esphome/esp-web-tools) 10.1.0 is served locally under its [Apache 2.0 license](vendor/esp-web-tools/LICENSE). The SmartRosary adaptation of the installation dialog reads the explicit USB erase choice and shows a localized data-loss warning and confirmation. The existing ESP dialog and vendor chunks include components from that project. NoSleep is loaded on demand from the existing CDN.
- Python, littlefs-python 0.18.0, FFmpeg and ffprobe build and inspect packages. See [requirements](https://github.com/drlechk/smartrosary-web-installer/blob/main/scripts/requirements-build.txt).
- [The vendored NVS codec](https://github.com/drlechk/smartrosary-web-installer/blob/main/scripts/vendor/README.md) retains its separate PolyForm license. Pinned language, audio and intention checkouts and firmware binaries retain their own licenses.

The project license applies only to original material for which the contributors can grant rights. Third-party components, embedded art, fonts, model outputs and separately licensed files retain their original terms. This inventory does not grant rights to them.

## Web toolchain

Manrope is served locally under the [SIL Open Font License](design/Manrope-LICENSE.txt). TypeScript checks the new browser entry points. esbuild compiles them. [package.json](package.json) lists direct packages and [package-lock.json](package-lock.json) pins the dependency graph.

| Direct npm package | Version | Declared license |
| --- | --- | --- |
| [esbuild](https://www.npmjs.com/package/esbuild) | 0.25.12 | MIT |
| [typescript](https://www.npmjs.com/package/typescript) | 5.9.3 | Apache-2.0 |

The sample device screens use the Smart Rosary mockup and the [Fátima wallpaper](https://github.com/drlechk/smartrosary-wallpaper). The time, prayer progress and device status in these renders are illustrative.

- The local WebAssembly wallpaper packer embeds [littlefs 2.11](vendor/littlefs/LICENSE.md). It operates on an in-memory image before USB installation.
