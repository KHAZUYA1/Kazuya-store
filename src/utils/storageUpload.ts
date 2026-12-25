import { getStorageInstance } from '../lib/firebase';

const MAX_IMAGE_DIMENSION = 1200;
const IMAGE_QUALITY = 0.82;
const MAX_IMAGE_MB = 8;
const MAX_LOGO_MB = 5;
const MAX_VIDEO_MB = 100;

async function compressImageIfNeeded(file: File): Promise<Blob | File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
        if (width >= height) {
          height = Math.round((height * MAX_IMAGE_DIMENSION) / width);
          width = MAX_IMAGE_DIMENSION;
        } else {
          width = Math.round((width * MAX_IMAGE_DIMENSION) / height);
          height = MAX_IMAGE_DIMENSION;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        'image/jpeg',
        IMAGE_QUALITY
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export async function uploadProductMedia(
  file: File,
  folder: 'covers' | 'gallery' | 'videos'
): Promise<string> {
  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');

  if (!isImage && !isVideo) {
    throw new Error('File harus berupa gambar (JPG, PNG, WEBP, GIF) atau video (MP4, WEBM, OGG).');
  }

  if (folder === 'videos' && !isVideo) {
    throw new Error('Pilih file video (MP4, WEBM, OGG) untuk slot video produk.');
  }

  if ((folder === 'covers' || folder === 'gallery') && !isImage) {
    throw new Error('Pilih file gambar untuk slot foto produk.');
  }

  const maxBytes = (isVideo ? MAX_VIDEO_MB : MAX_IMAGE_MB) * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(
      `Ukuran ${isVideo ? 'video' : 'foto'} maksimal ${isVideo ? MAX_VIDEO_MB : MAX_IMAGE_MB} MB.`
    );
  }

  const payload: Blob | File = isImage ? await compressImageIfNeeded(file) : file;
  const safeBaseName = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]/g, '_')
    .slice(0, 40);

  const ext =
    isImage && !(payload instanceof File)
      ? 'jpg'
      : file.name.split('.').pop()?.toLowerCase() || (isVideo ? 'mp4' : 'jpg');

  const filePath = `products/${folder}/${Date.now()}-${safeBaseName}.${ext}`;

  const [storage, { ref, uploadBytes, getDownloadURL }] = await Promise.all([
    getStorageInstance(),
    import('firebase/storage'),
  ]);

  const storageRef = ref(storage, filePath);
  const contentType =
    isVideo
      ? file.type || 'video/mp4'
      : payload instanceof File
        ? file.type
        : 'image/jpeg';

  const snapshot = await uploadBytes(storageRef, payload, { contentType });
  return getDownloadURL(snapshot.ref);
}

export async function uploadBrandLogo(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File logo harus berupa gambar (PNG, JPG, WEBP, SVG).');
  }

  const maxBytes = MAX_LOGO_MB * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(`Ukuran file logo maksimal ${MAX_LOGO_MB} MB.`);
  }

  const isSvgOrGif = file.type === 'image/svg+xml' || file.type === 'image/gif';
  const payload: Blob | File = isSvgOrGif ? file : await compressImageIfNeeded(file);

  const safeBaseName = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]/g, '_')
    .slice(0, 40);

  const ext =
    !isSvgOrGif && !(payload instanceof File)
      ? 'jpg'
      : file.name.split('.').pop()?.toLowerCase() || 'png';

  const filePath = `branding/logos/${Date.now()}-${safeBaseName}.${ext}`;

  const [storage, { ref, uploadBytes, getDownloadURL }] = await Promise.all([
    getStorageInstance(),
    import('firebase/storage'),
  ]);

  const storageRef = ref(storage, filePath);
  const contentType = isSvgOrGif
    ? file.type
    : payload instanceof File
      ? file.type
      : 'image/jpeg';

  const snapshot = await uploadBytes(storageRef, payload, { contentType });
  return getDownloadURL(snapshot.ref);
}