import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { isR2Configured } from "./env";

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const ALLOWED_VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export const MAX_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_VIDEO_BYTES = 80 * 1024 * 1024; // 80 MB

function getR2Client(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error("Cloudflare R2 credentials are not configured.");
  }

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    // Prevent AWS SDK v3 from injecting CRC32 checksum query params that R2 rejects on browser PUTs
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

export function validateMediaUpload(
  contentType: string,
  fileSize: number
): {
  valid: boolean;
  mediaType?: "image" | "video";
  extension?: string;
  error?: string;
} {
  if (contentType in ALLOWED_IMAGE_TYPES) {
    if (fileSize <= 0 || fileSize > MAX_IMAGE_BYTES) {
      return { valid: false, error: "Images must be under 25 MB." };
    }
    return {
      valid: true,
      mediaType: "image",
      extension: ALLOWED_IMAGE_TYPES[contentType],
    };
  }

  if (contentType in ALLOWED_VIDEO_TYPES) {
    if (fileSize <= 0 || fileSize > MAX_VIDEO_BYTES) {
      return { valid: false, error: "Videos must be under 80 MB." };
    }
    return {
      valid: true,
      mediaType: "video",
      extension: ALLOWED_VIDEO_TYPES[contentType],
    };
  }

  return {
    valid: false,
    error:
      "Unsupported file format. Use JPG, PNG, WebP, AVIF, GIF, MP4, MOV, or WebM.",
  };
}

export async function createR2PresignedUpload(params: {
  userId: string;
  contentType: string;
  fileSize: number;
}) {
  if (!isR2Configured()) {
    throw new Error("Cloudflare R2 environment variables are missing.");
  }

  const validation = validateMediaUpload(params.contentType, params.fileSize);
  if (!validation.valid || !validation.extension || !validation.mediaType) {
    throw new Error(validation.error ?? "Invalid file upload request.");
  }

  const bucket = process.env.R2_BUCKET_NAME!;
  const publicBase = process.env.R2_PUBLIC_URL!.replace(/\/+$/, "");
  const objectKey = `uploads/${params.userId}/${Date.now()}-${crypto.randomUUID()}.${validation.extension}`;

  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: objectKey,
    ContentType: params.contentType,
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
  const publicUrl = `${publicBase}/${objectKey}`;

  return {
    uploadUrl,
    objectKey,
    publicUrl,
    mediaType: validation.mediaType,
  };
}

export async function uploadBufferToR2(params: {
  userId: string;
  contentType: string;
  body: Buffer;
}) {
  if (!isR2Configured()) {
    throw new Error("Cloudflare R2 environment variables are missing.");
  }

  const validation = validateMediaUpload(params.contentType, params.body.byteLength);
  if (!validation.valid || !validation.extension || !validation.mediaType) {
    throw new Error(validation.error ?? "Invalid file upload.");
  }

  const bucket = process.env.R2_BUCKET_NAME!;
  const publicBase = process.env.R2_PUBLIC_URL!.replace(/\/+$/, "");
  const objectKey = `uploads/${params.userId}/${Date.now()}-${crypto.randomUUID()}.${validation.extension}`;

  const client = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: params.contentType,
      Body: params.body,
    })
  );

  return {
    objectKey,
    publicUrl: `${publicBase}/${objectKey}`,
    mediaType: validation.mediaType,
  };
}

export async function deleteR2Object(objectKey: string | null | undefined) {
  if (!objectKey || !isR2Configured()) return;

  const client = getR2Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: objectKey,
    })
  );
}
