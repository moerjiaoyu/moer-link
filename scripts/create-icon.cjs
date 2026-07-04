const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(data) {
  let crc = 0xffffffff;
  const table = [];
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  for (let i = 0; i < data.length; i++) {
    crc = table[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeBuffer = Buffer.from(type);
  const crcData = Buffer.concat([typeBuffer, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcData));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

const width = 512, height = 512;
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(width, 0);
ihdr.writeUInt32BE(height, 4);
ihdr[8] = 8;
ihdr[9] = 6;
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const rawData = [];
for (let y = 0; y < height; y++) {
  rawData.push(0);
  for (let x = 0; x < width; x++) {
    const cx = width / 2, cy = height / 2;
    const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
    const maxDist = Math.min(width, height) / 2 - 20;
    if (dist < maxDist) {
      rawData.push(79, 70, 229, 255);
    } else {
      rawData.push(15, 23, 42, 255);
    }
  }
}
const rawBuffer = Buffer.from(rawData);
const compressed = zlib.deflateSync(rawBuffer);

const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const ihdrChunk = createChunk('IHDR', ihdr);
const idatChunk = createChunk('IDAT', compressed);
const iendChunk = createChunk('IEND', Buffer.alloc(0));
const png = Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);

const outputPath = path.join(__dirname, '../assets/icon.png');
fs.writeFileSync(outputPath, png);
console.log(`Icon created at ${outputPath} (${width}x${height})`);
