// The same packer is used for the build-time defaults and browser selections.
async function packWallpapers(moduleBytes, width, height, entries) {
  const size = width === 240 ? 0xdd000 : 0x500000;
  if (!entries.length || entries.length > (width === 240 ? 5 : 10)) throw Error('Wallpaper count');
  const {instance} = await WebAssembly.instantiate(moduleBytes);
  const api = instance.exports;
  api._initialize();
  if (api.prepare(size)) throw Error('LittleFS format');
  const memory = new Uint8Array(api.memory.buffer);
  for (const {filename, bytes} of entries) {
    if (!/^[a-z0-9_-]{1,28}\.bin$/.test(filename) ||
        bytes.length !== width * height * 2 + 4 ||
        new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true) !== ((height<<21)|(width<<10)|4)) {
      throw Error('Invalid wallpaper');
    }
    memory.set(new TextEncoder().encode(filename+'\0'),api.filename());
    memory.set(bytes,api.buffer());
    if (api.append(bytes.length)) throw Error('LittleFS write');
  }
  const start = api.finish();
  if (!start) throw Error('LittleFS close');
  return memory.slice(start,start+size);
}

function wallpaperPixels(rgba,width,height) {
  const result = new Uint8Array(width*height*2+4);
  new DataView(result.buffer).setUint32(0,(height<<21)|(width<<10)|4,true);
  for (let i=0, j=4; i<rgba.length; i+=4) {
    const color = (rgba[i]&248)<<8 | (rgba[i+1]&252)<<3 | rgba[i+2]>>3;
    result[j++]=color>>8;
    result[j++]=color;
  }
  return result;
}
if (typeof module !== 'undefined') module.exports={packWallpapers,wallpaperPixels};
