const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const dir=path.resolve(__dirname,'../../assets/environments/mesh');
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.bin'));
assert.equal(files.length,61);
for(const f of files){
 const bytes=zlib.gunzipSync(fs.readFileSync(path.join(dir,f)));
 const n=bytes.readUInt32LE(0),count=bytes.readUInt32LE(4),solid=bytes.readUInt32LE(8);
 assert(n>0&&count>0&&solid<=count&&count%3===0&&solid%3===0,f);
 assert.equal(bytes.byteLength,12+n*16+count*4,f);
 if(solid<count)assert(fs.statSync(path.join(dir,f.replace('.bin','.png'))).size>0,f);
 for(let j=12+n*16;j<bytes.length;j+=4)assert(bytes.readUInt32LE(j)<n,f);
}
console.log('PASS',files.length,'compressed stage geometries, index ranges and required atlas files')
