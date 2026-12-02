import { v2 as cloudinary } from 'cloudinary';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export function isCloudinaryConfigured() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  return Boolean(
    CLOUDINARY_CLOUD_NAME &&
      CLOUDINARY_API_KEY &&
      CLOUDINARY_API_SECRET &&
      !CLOUDINARY_CLOUD_NAME.startsWith('your_')
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Upload a multer file buffer to Cloudinary, or fall back to local /uploads
 * storage if Cloudinary credentials are not yet configured.
 */
export async function uploadProofFile(file) {
  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'teamproof/submissions',
          resource_type: 'auto',
          use_filename: true,
          unique_filename: true,
        },
        (error, uploaded) => {
          if (error) return reject(error);
          resolve(uploaded);
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      storageProvider: 'cloudinary',
    };
  }

  // Local fallback when Cloudinary env vars are unset
  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  await fs.mkdir(uploadsDir, { recursive: true });
  const ext = path.extname(file.originalname) || '';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(uploadsDir, filename);
  await fs.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/${filename}`,
    publicId: filename,
    resourceType: file.mimetype.startsWith('image/') ? 'image' : 'raw',
    originalName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    storageProvider: 'local',
  };
}
