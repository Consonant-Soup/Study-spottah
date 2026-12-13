export const MAX_SPOT_PHOTOS = 5;
export const MAX_SPOT_PHOTO_BYTES = 8 * 1024 * 1024;
export const MAX_SPOT_PHOTOS_BYTES = 20 * 1024 * 1024;
export const ALLOWED_SPOT_PHOTO_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export function getSpotPhotoFiles(data: FormData): File[] {
  return data
    .getAll('images')
    .filter((image): image is File => image instanceof File && image.size > 0);
}

export function validateSpotPhotos(data: FormData): string {
  const images = data.getAll('images');
  if (images.some((image) => !(image instanceof File))) {
    return 'Invalid image upload.';
  }

  const photos = getSpotPhotoFiles(data);
  if (photos.length > MAX_SPOT_PHOTOS) {
    return `Upload no more than ${MAX_SPOT_PHOTOS} photos.`;
  }
  if (photos.some((photo) => !ALLOWED_SPOT_PHOTO_TYPES.has(photo.type))) {
    return 'Photos must be JPEG, PNG, WebP, or GIF images.';
  }
  if (photos.some((photo) => photo.size > MAX_SPOT_PHOTO_BYTES)) {
    return 'Each photo must be 8 MB or smaller.';
  }
  if (photos.reduce((total, photo) => total + photo.size, 0) > MAX_SPOT_PHOTOS_BYTES) {
    return 'The combined photo size must be 20 MB or smaller.';
  }
  return '';
}
