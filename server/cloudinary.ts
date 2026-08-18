import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

let isConfigured = false;

export function configureCloudinary(config?: {
  cloudinaryUrl?: string;
  cloudName?: string;
  apiKey?: string;
  apiSecret?: string;
}): boolean {
  if (config) {
    if (config.cloudinaryUrl) process.env.CLOUDINARY_URL = config.cloudinaryUrl.trim();
    if (config.cloudName) process.env.CLOUDINARY_CLOUD_NAME = config.cloudName.trim();
    if (config.apiKey) process.env.CLOUDINARY_API_KEY = config.apiKey.trim();
    if (config.apiSecret) process.env.CLOUDINARY_API_SECRET = config.apiSecret.trim();
  }

  isConfigured = false;
  const cld = getCloudinary();
  return isCloudinaryConfigured();
}

export function getCloudinary() {
  const cloudinaryUrl = process.env.CLOUDINARY_URL;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudinaryUrl) {
    cloudinary.config({ cloudinary_url: cloudinaryUrl });
    isConfigured = true;
  } else if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    isConfigured = true;
  } else {
    isConfigured = false;
  }
  return cloudinary;
}

export function isCloudinaryConfigured(): boolean {
  return !!(
    process.env.CLOUDINARY_URL ||
    (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)
  );
}

export interface CloudinaryUploadResult {
  url: string;
  public_id?: string;
  provider: 'cloudinary' | 'local';
}

/**
 * Upload a file (filepath or buffer) to Cloudinary
 */
export async function uploadToCloudinary(
  filePathOrBuffer: string | Buffer,
  options: {
    folder?: string;
    filename?: string;
    resource_type?: 'image' | 'auto';
  } = {}
): Promise<CloudinaryUploadResult> {
  const folder = options.folder || 'bushra_products';

  if (!isCloudinaryConfigured()) {
    // If it's a file path already saved locally, return local URL
    if (typeof filePathOrBuffer === 'string') {
      const filename = filePathOrBuffer.split('/').pop() || filePathOrBuffer.split('\\').pop();
      return {
        url: `/uploads/${filename}`,
        provider: 'local',
      };
    }
    throw new Error('Cloudinary n\'est pas configuré et aucun fichier local n\'a été fourni.');
  }

  const cld = getCloudinary();

  if (typeof filePathOrBuffer === 'string') {
    const result = await cld.uploader.upload(filePathOrBuffer, {
      folder,
      resource_type: options.resource_type || 'image',
      use_filename: true,
      unique_filename: true,
    });
    return {
      url: result.secure_url,
      public_id: result.public_id,
      provider: 'cloudinary',
    };
  } else {
    // Buffer upload
    return new Promise((resolve, reject) => {
      const uploadStream = cld.uploader.upload_stream(
        {
          folder,
          resource_type: options.resource_type || 'image',
        },
        (error, result) => {
          if (error || !result) {
            return reject(error || new Error('Erreur lors de l\'upload Cloudinary'));
          }
          resolve({
            url: result.secure_url,
            public_id: result.public_id,
            provider: 'cloudinary',
          });
        }
      );
      uploadStream.end(filePathOrBuffer);
    });
  }
}
