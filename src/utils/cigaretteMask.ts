// 3-pass studio white-background removal with 2px fringe erosion and color decontamination
// so cigarettes and hand-rolled blunts render cleanly with zero white halo or box artifact.

const maskCache = new Map<string, string>();
const pendingCache = new Map<string, Promise<string>>();

export function getMaskedCigaretteUrl(src: string): Promise<string> {
  const cached = maskCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = pendingCache.get(src);
  if (pending) return pending;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const targetH = Math.min(img.naturalHeight || 640, 680);
        const scale = targetH / (img.naturalHeight || 640);
        const w = Math.max(1, Math.round((img.naturalWidth || 420) * scale));
        const h = Math.max(1, targetH);

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        // 1. Detect actual cylinder bounds per row & overall core
        let foundMin = w;
        let foundMax = 0;
        let foundTop = h;
        let foundBottom = 0;

        for (let y = Math.floor(h * 0.03); y < Math.floor(h * 0.97); y++) {
          for (let x = Math.floor(w * 0.22); x < Math.floor(w * 0.78); x++) {
            const idx = (y * w + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const chroma = Math.max(r, g, b) - Math.min(r, g, b);
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;

            if (chroma > 15 || lum < 210) {
              if (x < foundMin) foundMin = x;
              if (x > foundMax) foundMax = x;
              if (y < foundTop) foundTop = y;
              if (y > foundBottom) foundBottom = y;
            }
          }
        }

        const cylMinX = foundMax > foundMin + 8 ? foundMin : Math.floor(w * 0.43);
        const cylMaxX = foundMax > foundMin + 8 ? foundMax : Math.ceil(w * 0.57);

        // Protect the inner bright white paper shaft core from ever leaking
        const safeInnerLeft = cylMinX + 6;
        const safeInnerRight = cylMaxX - 6;
        const safeInnerTop = Math.max(0, foundTop + 8);
        const safeInnerBottom = Math.min(h - 1, foundBottom - 6);

        // 2. Pass 1: Border-seeded flood-fill exterior studio white/gray background
        const visited = new Uint8Array(w * h);
        const isBg = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isExteriorCandidate = (x: number, y: number): boolean => {
          if (
            x >= safeInnerLeft &&
            x <= safeInnerRight &&
            y >= safeInnerTop &&
            y <= safeInnerBottom
          ) {
            return false;
          }
          const idx = (y * w + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const chroma = Math.max(r, g, b) - Math.min(r, g, b);
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          return lum > 214 && chroma < 24;
        };

        const enqueue = (x: number, y: number) => {
          const p = y * w + x;
          if (visited[p]) return;
          visited[p] = 1;
          if (isExteriorCandidate(x, y)) {
            isBg[p] = 1;
            queue[tail++] = p;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        while (head < tail) {
          const p = queue[head++];
          const x = p % w;
          const y = (p / w) | 0;
          if (x > 0) enqueue(x - 1, y);
          if (x < w - 1) enqueue(x + 1, y);
          if (y > 0) enqueue(x, y - 1);
          if (y < h - 1) enqueue(x, y + 1);
        }

        // 3. Pass 2: 2px Edge Choke + Color Decontamination to strip JPEG white halo
        const isBgChoked = new Uint8Array(isBg);
        for (let pass = 0; pass < 2; pass++) {
          const source = pass === 0 ? isBg : isBgChoked;
          const toRemove: number[] = [];
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const p = y * w + x;
              if (source[p]) continue;
              if (
                x >= safeInnerLeft + 2 &&
                x <= safeInnerRight - 2 &&
                y >= safeInnerTop + 2 &&
                y <= safeInnerBottom - 2
              ) {
                continue;
              }
              const hasBgNeighbor =
                source[p - 1] || source[p + 1] || source[p - w] || source[p + w];
              if (!hasBgNeighbor) continue;

              const idx = p * 4;
              const r = data[idx];
              const g = data[idx + 1];
              const b = data[idx + 2];
              const chroma = Math.max(r, g, b) - Math.min(r, g, b);
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;

              // Choke pale neutral halo pixels at the outer silhouette rim
              if (lum > 186 && chroma < 24) {
                toRemove.push(p);
              }
            }
          }
          for (const p of toRemove) {
            isBgChoked[p] = 1;
          }
        }

        // 4. Pass 3: Apply transparency + soft subpixel anti-alias + white veil decontamination
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const p = y * w + x;
            const idx = p * 4;
            if (isBgChoked[p]) {
              data[idx + 3] = 0;
              continue;
            }

            let bgNeighbors = 0;
            if (x > 0 && isBgChoked[p - 1]) bgNeighbors++;
            if (x < w - 1 && isBgChoked[p + 1]) bgNeighbors++;
            if (y > 0 && isBgChoked[p - w]) bgNeighbors++;
            if (y < h - 1 && isBgChoked[p + w]) bgNeighbors++;

            if (bgNeighbors > 0) {
              const r = data[idx];
              const g = data[idx + 1];
              const b = data[idx + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;

              // Decontaminate white studio bleed along border pixels
              if (lum > 140) {
                const factor = 0.86;
                data[idx] = Math.max(0, Math.min(255, Math.round((r - 36) / factor)));
                data[idx + 1] = Math.max(0, Math.min(255, Math.round((g - 36) / factor)));
                data[idx + 2] = Math.max(0, Math.min(255, Math.round((b - 36) / factor)));
              }
              data[idx + 3] = bgNeighbors >= 2 ? 115 : 205;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);

        // 5. Tightly crop to actual non-transparent bounding box
        let cropMinX = w;
        let cropMaxX = 0;
        let cropMinY = h;
        let cropMaxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 20) {
              if (x < cropMinX) cropMinX = x;
              if (x > cropMaxX) cropMaxX = x;
              if (y < cropMinY) cropMinY = y;
              if (y > cropMaxY) cropMaxY = y;
            }
          }
        }

        const cropW = cropMaxX - cropMinX + 1;
        const cropH = cropMaxY - cropMinY + 1;

        if (cropW > 10 && cropH > 36) {
          const croppedCanvas = document.createElement('canvas');
          croppedCanvas.width = cropW;
          croppedCanvas.height = cropH;
          const cCtx = croppedCanvas.getContext('2d');
          if (cCtx) {
            cCtx.drawImage(canvas, cropMinX, cropMinY, cropW, cropH, 0, 0, cropW, cropH);
            const url = croppedCanvas.toDataURL('image/png');
            maskCache.set(src, url);
            resolve(url);
            return;
          }
        }

        const fallbackUrl = canvas.toDataURL('image/png');
        maskCache.set(src, fallbackUrl);
        resolve(fallbackUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  pendingCache.set(src, promise);
  return promise;
}
