import { logger } from './logger';

/**
 * Converts a HEIC/HEIF file to JPEG.
 * Strategy: Try native browser decoding first (Safari/Chrome support HEIC),
 * then fall back to heic2any library.
 *
 * @param {File|Blob} file - The HEIC file to convert
 * @returns {Promise<Blob>} - A JPEG blob
 */
export async function convertHeicToJpeg(file) {
  // Strategy 1: Native browser decoding via Image + Canvas
  // Safari, Chrome 120+, and some other browsers can decode HEIC natively
  try {
    const jpeg = await nativeConvert(file);
    if (jpeg && jpeg.size > 0) return jpeg;
  } catch (_) {
    // Native decoding not supported, try library
  }

  // Strategy 2: heic2any library (WASM-based decoder)
  try {
    const heic2any = (await import('heic2any')).default;
    const convertedBlob = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.85
    });
    const raw = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
    return new Blob([raw], { type: 'image/jpeg' });
  } catch (libErr) {
    logger.error('heic2any conversion failed:', libErr);
  }

  throw new Error('HEIC photos cannot be converted in the browser. On iPhone: open the photo, tap Share, then "Save to Files" as JPEG. Or take a screenshot of the photo and upload that instead.');
}

/**
 * Detects whether a file is HEIC/HEIF based on MIME type and extension.
 * Some browsers report empty type for HEIC files.
 */
export function isHeicFile(file) {
  if (!file) return false;
  const type = file.type || '';
  const name = (file.name || '').toLowerCase();
  return (
    type === 'image/heic' ||
    type === 'image/heif' ||
    name.endsWith('.heic') ||
    name.endsWith('.heif') ||
    (type === '' && /\.(heic|heif)$/i.test(name))
  );
}

function nativeConvert(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    const cleanup = () => URL.revokeObjectURL(url);

    img.onload = () => {
      try {
        if (!img.naturalWidth || !img.naturalHeight) {
          cleanup();
          reject(new Error('Image decoded with zero dimensions'));
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            cleanup();
            if (blob && blob.size > 1000) {
              resolve(blob);
            } else {
              reject(new Error('Canvas toBlob produced empty or too-small result'));
            }
          },
          'image/jpeg',
          0.85
        );
      } catch (e) {
        cleanup();
        reject(e);
      }
    };

    img.onerror = () => {
      cleanup();
      reject(new Error('Browser cannot decode this image natively'));
    };

    // Timeout: if image doesn't load in 10 seconds, fail
    setTimeout(() => {
      cleanup();
      reject(new Error('Native decode timed out'));
    }, 10000);

    img.src = url;
  });
}
