/**
 * Minimal Self-Contained ISO/IEC 18004 QR Code Canvas Renderer (Byte Mode, ECC-L, Versions 1-6)
 */
window.renderQRCode = function renderQRCode(canvas, text) {
  const ctx = canvas.getContext('2d');
  const bytes = Array.from(new TextEncoder().encode(text));
  const VERSIONS = [
    [1, 26, 7, []],
    [2, 44, 10, [6, 18]],
    [3, 70, 15, [6, 22]],
    [4, 100, 20, [6, 26]],
    [5, 134, 26, [6, 30]],
    [6, 172, 18, [6, 34]]
  ];
  let verInfo = null;
  for (const v of VERSIONS) {
    const nb = v[0] === 6 ? 2 : 1;
    if (bytes.length + 2 <= v[1] - v[2] * nb) { verInfo = v; break; }
  }
  if (!verInfo) return false;

  const [ver, totalCw, ecCw, align] = verInfo;
  const numBlocks = ver === 6 ? 2 : 1;
  const dataCwTotal = totalCw - ecCw * numBlocks;

  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  const maxBits = dataCwTotal * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  for (let p = 0; bits.length < maxBits; p++) pushBits(p % 2 === 0 ? 0xec : 0x11, 8);

  const dataBytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    dataBytes.push(b);
  }

  const exp = new Uint8Array(512), log = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    exp[i] = x; log[x] = i;
    x <<= 1; if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
  const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : exp[log[a] + log[b]]);

  let gen = new Uint8Array([1]);
  for (let i = 0; i < ecCw; i++) {
    const next = new Uint8Array(gen.length + 1);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], exp[i]);
    }
    gen = next;
  }

  const rsEncode = (blk) => {
    const rem = new Uint8Array(ecCw);
    for (const byte of blk) {
      const f = byte ^ rem[0];
      rem.copyWithin(0, 1);
      rem[ecCw - 1] = 0;
      for (let j = 0; j < ecCw; j++) rem[j] ^= gfMul(gen[j + 1], f);
    }
    return rem;
  };

  const dataBlocks = [], ecBlocks = [], blockLen = dataCwTotal / numBlocks;
  for (let b = 0; b < numBlocks; b++) {
    const blk = dataBytes.slice(b * blockLen, (b + 1) * blockLen);
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk));
  }
  const finalBytes = [];
  for (let i = 0; i < blockLen; i++) for (let b = 0; b < numBlocks; b++) finalBytes.push(dataBlocks[b][i]);
  for (let i = 0; i < ecCw; i++) for (let b = 0; b < numBlocks; b++) finalBytes.push(ecBlocks[b][i]);

  const size = ver * 4 + 17;
  const mat = Array.from({ length: size }, () => new Uint8Array(size));
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
  const setFunc = (r, c, val) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    mat[r][c] = val ? 1 : 0; isFunc[r][c] = 1;
  };
  const placeFinder = (row, col) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const v = (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
                  (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
                  (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
        setFunc(row + dr, col + dc, v);
      }
    }
  };
  placeFinder(0, 0); placeFinder(0, size - 7); placeFinder(size - 7, 0);
  for (let i = 8; i < size - 8; i++) { setFunc(6, i, i % 2 === 0); setFunc(i, 6, i % 2 === 0); }
  for (const r of align) {
    for (const c of align) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
      for (let dr = -2; dr <= 2; dr++)
        for (let dc = -2; dc <= 2; dc++) setFunc(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  }
  for (let i = 0; i < 9; i++) if (i !== 6) { isFunc[8][i] = 1; isFunc[i][8] = 1; }
  for (let i = 0; i < 8; i++) { isFunc[8][size - 1 - i] = 1; isFunc[size - 1 - i][8] = 1; }
  setFunc(size - 8, 8, 1);

  let bitIdx = 0;
  const totalBits = finalBytes.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        const r = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
        if (!isFunc[r][c]) {
          let dark = bitIdx < totalBits ? (finalBytes[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;
          if (bitIdx < totalBits) bitIdx++;
          if ((r + c) % 2 === 0) dark ^= 1;
          mat[r][c] = dark;
        }
      }
    }
  }

  // ISO/IEC 18004 Format bits for ECC-L (01) + Mask 0 (000) => 0x77c4
  const fmt = 0x77c4;
  const fb = (i) => (fmt >>> i) & 1;
  for (let i = 0; i <= 5; i++) mat[i][8] = fb(i);
  mat[7][8] = fb(6);
  mat[8][8] = fb(7);
  mat[8][7] = fb(8);
  for (let i = 9; i < 15; i++) mat[8][14 - i] = fb(i);
  for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = fb(i);
  for (let i = 8; i < 15; i++) mat[size - 15 + i][8] = fb(i);

  const quiet = 3, modules = size + quiet * 2;
  const scale = Math.max(2, Math.floor(canvas.width / modules));
  const offset = Math.floor((canvas.width - modules * scale) / 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#080b12';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (mat[r][c]) ctx.fillRect(offset + (c + quiet) * scale, offset + (r + quiet) * scale, scale, scale);
    }
  }
  return true;
};
