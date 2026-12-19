import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

export function isR2Configured() {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET_NAME
  );
}

function getR2Client() {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
  });
}

function sanitizeFilename(name) {
  return String(name || 'file')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

/**
 * Upload a Buffer to Cloudflare R2 (or local storage/uploads fallback in dev).
 */
export async function uploadFile({ buffer, originalName, mimeType, folder = 'general' }) {
  const safeName = sanitizeFilename(originalName);
  const uniqueId = crypto.randomBytes(6).toString('hex');
  const fileKey = `${folder}/${Date.now()}-${uniqueId}-${safeName}`;

  if (isR2Configured()) {
    const client = getR2Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: fileKey,
        Body: buffer,
        ContentType: mimeType || 'application/octet-stream',
      })
    );

    const publicBase = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '');
    const fileUrl = publicBase ? `${publicBase}/${fileKey}` : `/api/files?key=${encodeURIComponent(fileKey)}`;
    return {
      key: fileKey,
      url: fileUrl,
      storage: 'r2',
    };
  }

  // Local fallback for seamless dev / self-hosted mode
  const fullPath = path.join(LOCAL_UPLOAD_DIR, fileKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);

  return {
    key: fileKey,
    url: `/api/files?key=${encodeURIComponent(fileKey)}`,
    storage: 'local',
  };
}

/**
 * Generate a signed download URL for Cloudflare R2 or read local file buffer.
 */
export async function getResumeDownload(fileKey, storage = 'r2') {
  if (storage === 'r2' && isR2Configured()) {
    const client = getR2Client();
    const url = await getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: fileKey,
      }),
      { expiresIn: 300 }
    );
    return { type: 'redirect', url };
  }

  const normalizedKey = path.normalize(fileKey).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(LOCAL_UPLOAD_DIR, normalizedKey);
  const buffer = await fs.readFile(fullPath);
  return { type: 'buffer', buffer, filename: path.basename(fullPath) };
}

export async function deleteStoredFile(fileKey, storage = 'r2') {
  try {
    if (storage === 'r2' && isR2Configured()) {
      const client = getR2Client();
      await client.send(
        new DeleteObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME,
          Key: fileKey,
        })
      );
      return true;
    }
    const normalizedKey = path.normalize(fileKey).replace(/^(\.\.(\/|\\|$))+/, '');
    await fs.unlink(path.join(LOCAL_UPLOAD_DIR, normalizedKey));
    return true;
  } catch {
    return false;
  }
}
