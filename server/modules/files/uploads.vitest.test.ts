import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "@/server/config";

const imageKitMocks = vi.hoisted(() => ({
  get: vi.fn<(fileId: string) => Promise<unknown>>(),
  delete: vi.fn<(fileId: string) => Promise<void>>(),
  buildSrc: vi.fn<(options: Record<string, unknown>) => string>(),
}));

vi.mock("@imagekit/nodejs", () => ({
  default: class ImageKitMock {
    files = { get: imageKitMocks.get, delete: imageKitMocks.delete };
    helper = { buildSrc: imageKitMocks.buildSrc };
  },
}));

import { signedUrl, verifyUpload } from "@/server/modules/files/uploads";

const USER_ID = "7e313352-25f9-42e5-bc99-ed0ca84cfaaa";
const FILE_ID = "imagekit-file-id";
const VALID_FILE = {
  filePath: `/proofs/${USER_ID}/proof.webp`,
  isPrivateFile: true,
  mime: "image/webp",
  size: 2_500,
};

describe("verifyUpload", () => {
  beforeEach(() => {
    vi.stubEnv("IMAGEKIT_PRIVATE_KEY", "test-private-key");
    vi.stubEnv("NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT", "https://ik.example.test");
    imageKitMocks.get.mockResolvedValue(VALID_FILE);
    imageKitMocks.delete.mockResolvedValue(undefined);
    imageKitMocks.buildSrc.mockReturnValue("https://ik.example.test/signed-proof");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("returns provider file details when the private proof satisfies the upload policy", async () => {
    await expect(verifyUpload(FILE_ID, { userId: USER_ID })).resolves.toEqual({
      fileId: FILE_ID,
      filePath: VALID_FILE.filePath,
      mime: VALID_FILE.mime,
      size: VALID_FILE.size,
    });
    expect(imageKitMocks.get).toHaveBeenCalledWith(FILE_ID);
    expect(imageKitMocks.delete).not.toHaveBeenCalled();
  });

  it.each([
    ["wrong folder", { filePath: "/proofs/another-user/proof.webp" }],
    ["public file", { isPrivateFile: false }],
    ["unsupported MIME", { mime: "image/gif" }],
    ["oversized file", { size: config.UPLOAD_MAX_BYTES + 1 }],
  ])("deletes a file with %s and rejects it", async (_caseName, changes) => {
    imageKitMocks.get.mockResolvedValue({ ...VALID_FILE, ...changes });

    await expect(verifyUpload(FILE_ID, { userId: USER_ID })).rejects.toMatchObject({
      code: "UPLOAD_INVALID",
    });
    expect(imageKitMocks.delete).toHaveBeenCalledWith(FILE_ID);
  });

  it("attempts cleanup when ImageKit cannot load the requested file", async () => {
    imageKitMocks.get.mockRejectedValue(new Error("ImageKit unavailable"));

    await expect(verifyUpload(FILE_ID, { userId: USER_ID })).rejects.toMatchObject({
      code: "UPLOAD_INVALID",
    });
    expect(imageKitMocks.delete).toHaveBeenCalledWith(FILE_ID);
  });

  it("creates a short-lived signed URL for a verified private path", () => {
    expect(signedUrl(VALID_FILE.filePath)).toBe("https://ik.example.test/signed-proof");
    expect(imageKitMocks.buildSrc).toHaveBeenCalledWith({
      urlEndpoint: "https://ik.example.test",
      src: VALID_FILE.filePath,
      signed: true,
      expiresIn: config.SIGNED_URL_TTL_SECONDS,
    });
  });
});