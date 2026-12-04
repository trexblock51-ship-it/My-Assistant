import { MAX_OWNER_PHOTO_URL_LENGTH, sanitizePhotoURL } from './firestoreProfiles';

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('មិនអាចអានឯកសាររូបភាពបានទេ។'));
      }
    };
    reader.onerror = () => reject(new Error('មិនអាចអានឯកសាររូបភាពបានទេ។'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('មិនអាចបើករូបភាពនេះបានទេ សូមសាកល្បងរូបភាពផ្សេង។'));
    img.src = src;
  });
}

function renderSquareDataURL(
  img: HTMLImageElement,
  size: number,
  mimeType: 'image/webp' | 'image/jpeg',
  quality: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser មិនគាំទ្រការបំលែងរូបភាពទេ។');
  }

  const srcW = img.naturalWidth || img.width || size;
  const srcH = img.naturalHeight || img.height || size;
  const side = Math.min(srcW, srcH);
  const sx = Math.max(0, Math.floor((srcW - side) / 2));
  const sy = Math.max(0, Math.floor((srcH - side) / 2));

  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, size, size);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

  return canvas.toDataURL(mimeType, quality);
}

export async function processProfileImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('សូមជ្រើសរើសឯកសារជារូបភាព (JPG, PNG, WebP ឬ GIF)។');
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error('រូបភាពមានទំហំធំពេក (សូមជ្រើសរូបភាពតូចជាង 15MB)។');
  }

  // Preserve animated GIFs directly when compact enough for Firestore storage
  if (file.type === 'image/gif') {
    const rawGifUrl = await readFileAsDataURL(file);
    const safeGif = sanitizePhotoURL(rawGifUrl);
    if (safeGif) {
      return safeGif;
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);

    const attempts: Array<{
      size: number;
      mime: 'image/webp' | 'image/jpeg';
      quality: number;
    }> = [
      { size: 256, mime: 'image/webp', quality: 0.86 },
      { size: 256, mime: 'image/jpeg', quality: 0.84 },
      { size: 224, mime: 'image/webp', quality: 0.74 },
      { size: 224, mime: 'image/jpeg', quality: 0.74 },
      { size: 192, mime: 'image/jpeg', quality: 0.62 },
    ];

    for (const attempt of attempts) {
      const candidate = renderSquareDataURL(
        img,
        attempt.size,
        attempt.mime,
        attempt.quality
      );
      if (candidate.length <= MAX_OWNER_PHOTO_URL_LENGTH) {
        const sanitized = sanitizePhotoURL(candidate);
        if (sanitized) return sanitized;
      }
    }

    throw new Error('ទំហំរូបភាពធំពេក សូមជ្រើសរូបភាពផ្សេង។');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
