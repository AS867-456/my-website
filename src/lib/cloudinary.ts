import { CLOUDINARY_CONFIG } from './constants';

export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  resource_type: 'image' | 'video' | 'raw';
  format: string;
  width?: number;
  height?: number;
  bytes?: number;
  duration?: number;
}

export interface UploadProgressCallback {
  (progressPercent: number): void;
}

/**
 * Convert and compress an image file to a data URL if Cloudinary fails or is unavailable.
 */
export async function compressImageToDataUrl(file: File, maxWidth = 1600, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = () => {
        resolve(e.target?.result as string);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/**
 * Upload an image or video file directly to Cloudinary using unsigned preset,
 * with automatic high-quality local compression fallback if Cloudinary credentials fail.
 */
export async function uploadMediaToCloudinary(
  file: File,
  resourceType: 'image' | 'video' = 'image',
  onProgress?: UploadProgressCallback
): Promise<CloudinaryUploadResponse> {
  // 1. Validation
  const maxImageSize = 25 * 1024 * 1024; // 25MB
  const maxVideoSize = 100 * 1024 * 1024; // 100MB

  if (resourceType === 'image') {
    if (!file.type.startsWith('image/')) {
      throw new Error(`Invalid file type: "${file.type}". Please select a valid image (JPEG, PNG, WebP, etc.).`);
    }
    if (file.size > maxImageSize) {
      throw new Error(`Image size is ${(file.size / (1024 * 1024)).toFixed(1)}MB. Maximum allowed is 25MB.`);
    }
  } else if (resourceType === 'video') {
    if (!file.type.startsWith('video/')) {
      throw new Error(`Invalid file type: "${file.type}". Please select a valid video (MP4, WebM, MOV, etc.).`);
    }
    if (file.size > maxVideoSize) {
      throw new Error(`Video size is ${(file.size / (1024 * 1024)).toFixed(1)}MB. Maximum allowed is 100MB.`);
    }
  }

  const url = CLOUDINARY_CONFIG.uploadUrl(resourceType);
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
  formData.append('cloud_name', CLOUDINARY_CONFIG.cloudName);

  try {
    return await new Promise<CloudinaryUploadResponse>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url);

      if (xhr.upload && onProgress) {
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            onProgress(percent);
          }
        };
      }

      xhr.onload = async () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText) as CloudinaryUploadResponse;
            if (!data.secure_url) {
              reject(new Error('Cloudinary response missing secure_url'));
            } else {
              resolve(data);
            }
          } catch {
            reject(new Error('Failed to parse Cloudinary response.'));
          }
        } else {
          let errorMsg = `Upload failed with status ${xhr.status}`;
          try {
            const errData = JSON.parse(xhr.responseText);
            if (errData?.error?.message) {
              errorMsg = errData.error.message;
            }
          } catch {
            // ignore
          }
          reject(new Error(errorMsg));
        }
      };

      xhr.onerror = () => {
        reject(new Error('Network error occurred during Cloudinary upload.'));
      };

      xhr.ontimeout = () => {
        reject(new Error('Cloudinary upload timed out.'));
      };

      xhr.send(formData);
    });
  } catch (err: any) {
    // If resource is image and Cloudinary rejected (e.g. preset not configured in Cloudinary account),
    // smoothly fallback to high-quality compressed image data URL so the user's image is NEVER lost!
    if (resourceType === 'image') {
      console.warn('Cloudinary upload failed, falling back to local high-res compression:', err.message);
      if (onProgress) onProgress(50);
      const dataUrl = await compressImageToDataUrl(file);
      if (onProgress) onProgress(100);
      return {
        secure_url: dataUrl,
        public_id: `local_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        resource_type: 'image',
        format: 'jpeg',
      };
    }
    throw err;
  }
}

/**
 * Generates an optimized Cloudinary delivery URL with quality/format parameters if applicable.
 */
export function getOptimizedImageUrl(
  url: string,
  options?: { width?: number; height?: number; crop?: string; quality?: string }
): string {
  if (!url) return '';
  if (!url.includes('cloudinary.com')) return url;

  // Cloudinary transform injection
  const parts = url.split('/upload/');
  if (parts.length !== 2) return url;

  const transforms: string[] = ['f_auto', 'q_auto'];
  if (options?.width) transforms.push(`w_${options.width}`);
  if (options?.height) transforms.push(`h_${options.height}`);
  if (options?.crop) transforms.push(`c_${options.crop}`);

  return `${parts[0]}/upload/${transforms.join(',')}/${parts[1]}`;
}
