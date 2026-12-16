"""Extract and validate the native USB wallpapers for each model."""
from pathlib import Path
import sys
import hashlib
from littlefs import LittleFS

base = ['fatima', 'jezus', 'guadalupe', 'czestochowa', 'medjugorje']
root = Path(sys.argv[1]) / 'wallpaper'
for folder, w, h in [('', 240, 240), ('s3', 466, 466),
                     ('s3-amoled-1-8-portrait', 368, 448),
                     ('s3-amoled-1-8-landscape', 448, 368)]:
    folder = root / folder
    names = base if w == 240 else base + ['joyful', 'luminous', 'sorrowful', 'glorious']
    hashes = set()
    for package, filename in [('painted', 'littlefs.bin'), ('graphic', 'graphic.bin')]:
        raw = (folder / filename).read_bytes()
        if len(raw) != (0xdd000 if w == 240 else 0x500000):
            raise ValueError(f'Unexpected wallpaper partition size in {folder / filename}')
        fs = LittleFS(block_size=4096, block_count=len(raw)//4096, read_size=1,
                      prog_size=1, cache_size=4096, lookahead_size=32, block_cycles=500,
                      name_max=64, mount=False)
        fs.context.buffer[:] = raw
        fs.mount()
        files = [f'{i:02d}_{name}.bin' for i, name in enumerate(names, 1)]
        device_files = [f.replace(".bin", "-g.bin") for f in files] if package == "graphic" else files
        if sorted(fs.listdir('/')) != device_files:
            raise ValueError(f'Unexpected wallpapers in {folder / filename}')
        out = folder / package
        out.mkdir(exist_ok=True)
        for file, device_file in zip(files, device_files):
            with fs.open('/' + device_file, 'rb') as image:
                data = image.read()
            digest = hashlib.sha256(data).digest()
            if (len(data) != 4 + w*h*2 or digest in hashes or
                    int.from_bytes(data[:4], 'little') != ((h << 21) | (w << 10) | 4)):
                raise ValueError(f'Invalid or duplicate wallpaper {out / file}')
            hashes.add(digest)
            (out / file).write_bytes(data)
        fs.unmount()
