import "server-only";
import ImageKit from "@imagekit/nodejs";
import { config, getProofFolderForUser } from "@/server/config";
import { AppError } from "@/server/lib/AppError";

type ImageKitClient = InstanceType<typeof ImageKit>;

let imageKitClient: ImageKitClient | undefined;

function getImageKitClient(): ImageKitClient {
  if (imageKitClient) {
    return imageKitClient;
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

  if (!privateKey) {
    throw new AppError("INTERNAL_ERROR");
  }

  imageKitClient = new ImageKit({ privateKey });
  return imageKitClient;
}

async function deleteFile(client: ImageKitClient, fileId: string): Promise<void> {
  try {
    await client.files.delete(fileId);
  } catch {
    return;
  }
}

export async function verifyUpload(
  fileId: string,
  { userId }: Readonly<{ userId: string }>,
): Promise<Readonly<{ fileId: string; filePath: string; mime: string; size: number }>> {
  if (!fileId.trim()) {
    throw new AppError("UPLOAD_INVALID");
  }

  const client = getImageKitClient();
  let file: Awaited<ReturnType<typeof client.files.get>>;

  try {
    file = await client.files.get(fileId);
  } catch {
    await deleteFile(client, fileId);
    throw new AppError("UPLOAD_INVALID");
  }

  const folder = getProofFolderForUser(userId);
  const fileName = file.filePath?.startsWith(folder) ? file.filePath.slice(folder.length) : "";
  const hasValidPath = fileName.length > 0 && !fileName.includes("/");
  const hasValidMime = config.ALLOWED_MIME.some((mime) => mime === file.mime);
  const hasValidSize = typeof file.size === "number" && file.size <= config.UPLOAD_MAX_BYTES;

  if (!hasValidPath || file.isPrivateFile !== true || !hasValidMime || !hasValidSize) {
    await deleteFile(client, fileId);
    throw new AppError("UPLOAD_INVALID");
  }

  return {
    fileId,
    filePath: file.filePath as string,
    mime: file.mime as string,
    size: file.size as number,
  };
}

export function signedUrl(path: string): string {
  const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

  if (!urlEndpoint) {
    throw new AppError("INTERNAL_ERROR");
  }

  return getImageKitClient().helper.buildSrc({
    urlEndpoint,
    src: path,
    signed: true,
    expiresIn: config.SIGNED_URL_TTL_SECONDS,
  });
}