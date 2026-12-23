import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PhotoSlot, type PhotoSlotState } from "@/components/log/PhotoSlot";

vi.mock("@/hooks/useProofUpload", () => ({
  useProofUpload: () => ({
    state: { status: "empty" },
    uploadFile: async () => {},
    retry: () => {},
    reset: () => {},
  }),
}));

function renderSlot(state: PhotoSlotState = { status: "empty" }): string {
  return renderToStaticMarkup(
    createElement(PhotoSlot, { id: "wide-shot", label: "Wide shot", state }),
  );
}

describe("PhotoSlot", () => {
  it("renders an accessible camera/file picker in its empty state", () => {
    const markup = renderSlot();

    expect(markup).toContain("Wide shot");
    expect(markup).toContain("Tap to capture wide shot");
    expect(markup).toContain('accept="image/*"');
    expect(markup).toContain('capture="environment"');
  });

  it("renders a local preview with descriptive alternative text", () => {
    const markup = renderSlot({ status: "preview", previewUrl: "/preview.jpg" });

    expect(markup).toContain('alt="Wide shot preview"');
    expect(markup).toContain('aria-label="Remove wide shot photo"');
  });

  it("renders upload progress with a numeric value", () => {
    const markup = renderSlot({ status: "uploading", progress: 40, previewUrl: "/preview.jpg" });

    expect(markup).toContain("Uploading wide shot");
    expect(markup).toContain('aria-label="Wide shot upload progress"');
    expect(markup).toContain('aria-valuenow="40"');
  });

  it("renders upload errors below the slot with an alert role", () => {
    const markup = renderSlot({ status: "error", message: "Choose another photo." });

    expect(markup).toContain("Photo upload failed");
    expect(markup).toContain("Choose another photo.");
    expect(markup).toContain('role="alert"');
  });
});