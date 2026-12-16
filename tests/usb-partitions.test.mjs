import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { crc32 } from 'node:zlib';
import { prepareUsbUpdate } from '../vendor/esp-web-tools/smartrosary-usb.js';

const md5 = bytes => createHash('md5').update(bytes).digest('hex');
const builds = JSON.parse(readFileSync('manifest.json')).builds;
function fixture(build) {
  const part = offset => readFileSync(build.parts.find(p => p.offset === offset).path);
  const table = part(0x8000);
  const ota = part(0xe000);
  const layout = {};
  for (let i=0; table.readUInt16LE(i)===0x50aa; i+=32) {
    layout[table.toString('ascii',i+12,i+28).split('\0')[0]] = {
      address: table.readUInt32LE(i+4), size: table.readUInt32LE(i+8),
    };
  }
  const loader = {
    chip: { CHIP_NAME: build.chipFamily }, IS_STUB:true,
    async flashMd5sum(address, size) {
      const data = address === 0x8000 ? table : ota;
      assert.equal(size, data.length);
      return md5(data);
    },
    async readFlash(address, size) {
      assert.deepEqual([address, size], [0xe000,0x2000]);
      return ota;
    },
    toHex: bytes => bytes.toString('hex'),
    transport: { async *read() { yield Buffer.from(md5(ota),'hex'); } },
  };
  return { layout, loader, ota, firmware: () => ({address:0x10000,data:part(0x10000).toString('latin1')}) };
}

for (const build of builds) {
  test(build.name+' checks the installed layout and keeps every data partition within bounds', async () => {
    const {layout, loader} = fixture(build);
    loader.readFlash = () => assert.fail('data updates never need OTA records');
    for (const [name, {address, size}] of Object.entries(layout)) {
      const files = [{address, data:'X'.repeat(size)}];
      const check = () => prepareUsbUpdate(loader,files,false);
      if (['nvsints','nvslang','wallpaper','audio-rosary'].includes(name)) {
        await check();
        assert.equal(files[0].address,address);
        files[0].data += 'X';
      }
      await assert.rejects(check);
    }
    const language = {address:layout.nvslang.address,data:'X'.repeat(layout.nvslang.size)};
    await assert.rejects(prepareUsbUpdate(loader,[language],true));
    await assert.rejects(prepareUsbUpdate(loader,[language,language],false));
    await assert.rejects(prepareUsbUpdate(loader,[],false));
    loader.flashMd5sum = async () => 'different partition table';
    await assert.rejects(prepareUsbUpdate(loader,[language],false));
  });

  test(build.name+' follows boot_app0 and subsequent OTA updates without writing OTA metadata', async () => {
    const {layout, loader, ota, firmware} = fixture(build);
    const files=[firmware()];
    await prepareUsbUpdate(loader,files,false);
    assert.deepEqual(files.map(f=>f.address),[layout.app0.address]);
    ota.writeUInt32LE(2,4096);
    ota.writeUInt32LE(crc32(ota.subarray(4096,4100),0xffffffff),4096+28);
    await prepareUsbUpdate(loader,files,false);
    assert.deepEqual(files.map(f=>f.address),[layout.app1.address]);
    ota.writeUInt32LE(3,4096+24); // OTA_IMG_INVALID
    const rollback = [firmware()];
    await prepareUsbUpdate(loader,rollback,false);
    assert.equal(rollback[0].address,layout.app0.address);
  });
}

test('rejects corrupt application images and ambiguous boot data', async () => {
  const {loader,ota,firmware}=fixture(builds[0]);
  const image = firmware();
  image.data = image.data.slice(0,-1);
  await assert.rejects(prepareUsbUpdate(loader,[image],false));
  ota.fill(255);
  await assert.rejects(prepareUsbUpdate(loader,[firmware()],false));
  ota.writeUInt32LE(1);
  await assert.rejects(prepareUsbUpdate(loader,[firmware()],false));
});
