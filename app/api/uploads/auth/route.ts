import { getUploadAuthParams } from "@imagekit/next/server";
import { z } from "zod";
import { config, getProofFolderForUser } from "@/server/config";
import { handle, ok } from "@/server/lib/http";
import { AppError } from "@/server/lib/AppError";
import { uploadAuthRateLimit } from "@/server/lib/rateLimit";

export const GET = handle(
  {
    access: "user",
    onboarded: true,
    capability: "log",
    rateLimit: uploadAuthRateLimit,
    schema: z.undefined(),
  },
  async ({ user }) => {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;

    if (!privateKey || !publicKey) {
      throw new AppError("INTERNAL_ERROR");
    }

    const auth = getUploadAuthParams({ privateKey, publicKey });

    return ok({
      ...auth,
      publicKey,
      folder: getProofFolderForUser(user.id),
      allowedMime: config.ALLOWED_MIME,
      maxBytes: config.UPLOAD_MAX_BYTES,
    });
  },
);