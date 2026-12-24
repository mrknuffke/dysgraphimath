import { isHeicFile, convertHeicToJpeg } from './heicConverter';
import { UserError } from './userError';
import { logger } from './logger';

// Vercel refuses requests over 4.5 MB, and files grow by a third when encoded as text.
const MAX_ENCODED = 4_000_000;
const MAX_SIDE = 2400; // plenty for reading a page of handwriting

function readAsDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

function openImage(blob) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image would not open')); };
        img.src = url;
    });
}

/** The width and height to draw at so the longer side is no more than `maxSide`. */
export function fitWithin(width, height, maxSide) {
    const scale = Math.min(1, maxSide / Math.max(width, height));
    return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * Gets a photo or PDF ready to send: any image becomes an upright JPEG small enough to upload.
 * @param {File|Blob} file
 * @returns {Promise<string>} a data URL
 * @throws {UserError}
 */
export async function prepareFile(file) {
    if (file.type === 'application/pdf') {
        const dataUrl = await readAsDataUrl(file);
        if (dataUrl.length > MAX_ENCODED) {
            throw new UserError('That PDF is too big (the limit is 3 MB). Try a photo of the page instead.', 'too_big');
        }
        return dataUrl;
    }

    let img;
    try {
        img = await openImage(file);
    } catch (error) {
        if (!isHeicFile(file)) throw new UserError("I can't open that kind of file. Use a photo or a PDF.", 'unreadable');
        try {
            img = await openImage(await convertHeicToJpeg(file));
        } catch (heicError) {
            logger.error('HEIC conversion failed:', error, heicError);
            throw new UserError("This browser can't open that iPhone photo (HEIC). Take a screenshot of it and use that.", 'unreadable');
        }
    }

    const canvas = document.createElement('canvas');
    for (let side = MAX_SIDE; ; side = Math.round(side * 0.7)) {
        Object.assign(canvas, fitWithin(img.naturalWidth, img.naturalHeight, side));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white'; // JPEGs have no transparency
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        if (dataUrl.length <= MAX_ENCODED) return dataUrl;
    }
}
