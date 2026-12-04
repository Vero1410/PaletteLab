import { useCallback, useEffect, useRef, useState } from 'react';
import { generateHarmoniousPalette } from '../utils/color';
import { extractPaletteFromImageFile } from '../utils/imageColorExtractor';

function waitNextFrame() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 0);
    }
  });
}

export function useImageExtractor() {
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [error, setError] = useState(null);
  const [imageMeta, setImageMeta] = useState(null);
  const [extractedPalette, setExtractedPalette] = useState([]);
  const [workingPalette, setWorkingPalette] = useState([]);
  const [isRemixed, setIsRemixed] = useState(false);
  const [remixHarmony, setRemixHarmony] = useState('editorial');

  const activeUrlRef = useRef(null);
  const requestIdRef = useRef(0);
  const anchorIndexRef = useRef(0);

  const revokeActiveUrl = useCallback(() => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeActiveUrl();
    };
  }, [revokeActiveUrl]);

  const processFile = useCallback(
    async (file) => {
      if (!file) return;

      const currentRequestId = requestIdRef.current + 1;
      requestIdRef.current = currentRequestId;

      setStatus('loading');
      setError(null);

      // Yield a frame so loading feedback renders cleanly before Canvas quantization
      await waitNextFrame();

      try {
        const result = await extractPaletteFromImageFile(file);

        if (requestIdRef.current !== currentRequestId) {
          URL.revokeObjectURL(result.imageMeta.url);
          return;
        }

        revokeActiveUrl();
        activeUrlRef.current = result.imageMeta.url;
        anchorIndexRef.current = 0;

        setImageMeta(result.imageMeta);
        setExtractedPalette(result.palette);
        setWorkingPalette(result.palette);
        setIsRemixed(false);
        setStatus('success');
      } catch (err) {
        if (requestIdRef.current !== currentRequestId) return;
        setError(err?.message || 'Unable to extract colors from this image.');
        setStatus(imageMeta ? 'success' : 'error');
      }
    },
    [imageMeta, revokeActiveUrl]
  );

  const removeImage = useCallback(() => {
    requestIdRef.current += 1;
    revokeActiveUrl();
    setImageMeta(null);
    setExtractedPalette([]);
    setWorkingPalette([]);
    setIsRemixed(false);
    setError(null);
    setStatus('idle');
  }, [revokeActiveUrl]);

  const clearError = useCallback(() => {
    setError(null);
    setStatus((prev) => {
      if (prev === 'error') {
        return imageMeta ? 'success' : 'idle';
      }
      return prev;
    });
  }, [imageMeta]);

  const toggleLock = useCallback((id) => {
    setWorkingPalette((prev) =>
      prev.map((swatch) =>
        swatch.id === id ? { ...swatch, locked: !swatch.locked } : swatch
      )
    );
  }, []);

  const generateFromExtracted = useCallback(
    (overrideHarmony) => {
      if (extractedPalette.length === 0) return;

      const modeToUse =
        typeof overrideHarmony === 'string' ? overrideHarmony : remixHarmony;

      const anchorSwatch =
        extractedPalette[anchorIndexRef.current % extractedPalette.length];
      anchorIndexRef.current += 1;

      setWorkingPalette((prev) => {
        if (prev.every((item) => item.locked)) return prev;
        const generated = generateHarmoniousPalette(
          prev,
          modeToUse,
          anchorSwatch?.hex
        );
        return generated.map((item) =>
          item.locked ? item : { ...item, dominance: null }
        );
      });
      setIsRemixed(true);
    },
    [extractedPalette, remixHarmony]
  );

  const resetToExtracted = useCallback(() => {
    if (extractedPalette.length === 0) return;
    setWorkingPalette(extractedPalette.map((item) => ({ ...item, locked: false })));
    setIsRemixed(false);
  }, [extractedPalette]);

  const lockedCount = workingPalette.filter((swatch) => swatch.locked).length;
  const allLocked =
    workingPalette.length > 0 && lockedCount === workingPalette.length;

  return {
    status,
    error,
    imageMeta,
    extractedPalette,
    workingPalette,
    isRemixed,
    remixHarmony,
    setRemixHarmony,
    lockedCount,
    allLocked,
    processFile,
    removeImage,
    clearError,
    toggleLock,
    generateFromExtracted,
    resetToExtracted,
  };
}
