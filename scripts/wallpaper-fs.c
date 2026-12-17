// Memory-backed LittleFS image for USB installs. Build against littlefs v2.11.
#include "lfs.h"
#include <string.h>
#define SECTOR 4096
static unsigned char image[0x500000], pixels[466*466*2+4];
static lfs_t fs;
static unsigned size;
static int read_block(const struct lfs_config *c, lfs_block_t b, lfs_off_t off, void *dst, lfs_size_t len){
    memcpy(dst,image+b*SECTOR+off,len);
    return 0;
}
static int write_block(const struct lfs_config *c, lfs_block_t b, lfs_off_t off, const void *src, lfs_size_t len){
    memcpy(image+b*SECTOR+off,src,len);
    return 0;
}
static int erase_block(const struct lfs_config *c,lfs_block_t b){
    memset(image+b*SECTOR,0xff,SECTOR);
    return 0;
}
static int flush(const struct lfs_config *c){return 0;}
static struct lfs_config config={
    .read=read_block,.prog=write_block,.erase=erase_block,.sync=flush,
    .read_size=1,.prog_size=1,.block_size=SECTOR,.cache_size=SECTOR,
    .lookahead_size=32,.block_cycles=500,.name_max=64
};
int prepare(unsigned bytes){
    if(bytes!=0xdd000 && bytes!=sizeof(image))return -1;
    size=bytes;
    config.block_count=bytes/SECTOR;
    memset(image,0xff,size);
    int rc=lfs_format(&fs,&config);
    return rc ? rc : lfs_mount(&fs,&config);
}
unsigned char *buffer(void){return pixels;}
static char path[64];
char *filename(void){return path;}
int append(unsigned len){
    if(len>sizeof(pixels) || !path[0] || path[63])return -1;
    lfs_file_t f;
    int rc=lfs_file_open(&fs,&f,path,LFS_O_WRONLY|LFS_O_CREAT|LFS_O_EXCL);
    if(rc)return rc;
    int count=lfs_file_write(&fs,&f,pixels,len);
    rc=lfs_file_close(&fs,&f);
    return count==(int)len?rc:-1;
}
unsigned char *finish(void){return lfs_unmount(&fs)==0 ? image : NULL;}

// Edit a private copy of the selected voice image. Never format that image.
unsigned char *audio_image(void) { return image; }
int mount_audio(void) {
    size=0x134000;
    config.block_count=size/SECTOR;
    return lfs_mount(&fs,&config);
}
int remove_file(void) { return lfs_remove(&fs,path); }
int remaining(void) {
    lfs_ssize_t used=lfs_fs_size(&fs);
    return used < 0 ? -1 : (int)config.block_count-used;
}
