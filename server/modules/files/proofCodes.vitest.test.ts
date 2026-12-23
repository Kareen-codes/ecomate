import { describe, expect, it } from "vitest";
import { config } from "@/server/config";
import { generateProofCode } from "@/server/modules/files/proofCodes";

describe("generateProofCode", () => {
  it("uses the configured length and unambiguous alphabet", () => {
    const code = generateProofCode();

    expect(code).toHaveLength(config.PROOF_CODE_LENGTH);
    expect(code).toMatch(new RegExp(`^[${config.PROOF_CODE_ALPHABET}]+$`));
  });
});