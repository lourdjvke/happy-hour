import { useEffect, useState } from 'react';
import { getMaskedCigaretteUrl } from '../utils/cigaretteMask';

const syncCache = new Map<string, string>();

export function useMaskedCigarette(src: string): {
  url: string | null;
  ready: boolean;
} {
  const [url, setUrl] = useState<string | null>(() => syncCache.get(src) ?? null);

  useEffect(() => {
    let active = true;
    const cached = syncCache.get(src);
    if (cached) {
      setUrl(cached);
      return;
    }

    getMaskedCigaretteUrl(src).then((masked) => {
      if (!active) return;
      syncCache.set(src, masked);
      setUrl(masked);
    });

    return () => {
      active = false;
    };
  }, [src]);

  return { url, ready: url !== null };
}
