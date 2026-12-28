import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LogActivityForm } from "@/components/log/LogActivityForm";

const submissionState = vi.hoisted(() => ({
  result: null as unknown,
  error: null as { code: string | null; message: string } | null,
  isSaving: false,
  reset: vi.fn(),
  submitSubmission: vi.fn(),
}));
const proofCodeState = vi.hoisted(() => ({
  code: "ABC234" as string | null,
  secondsRemaining: 120,
  isLoading: false,
  isRestoring: false,
  error: null as string | null,
  refresh: async () => {},
}));

const CATEGORY_ID = "7b7f4b1b-9d8a-4b2d-8f21-8f6f7a10a801";
const TEMPLATE_ID = "55b8c5d6-7a73-4c44-82b4-9f6211d2c026";
const CATEGORIES = [{ id: CATEGORY_ID, name: "Plastic", summary: "Plastic recycling" }];
const WEEKLY = {
  template: { id: TEMPLATE_ID, title: "Sort household plastic", instruction: "Separate clean plastic." },
  count: 1,
  target: 3,
};
type LogFormProps = ComponentProps<typeof LogActivityForm>;

vi.mock("@/hooks/useProofUpload", () => ({
  useProofUpload: () => ({
    state: { status: "empty" },
    uploadFile: async () => {},
    retry: () => {},
    reset: () => {},
  }),
}));
vi.mock("@/hooks/useProofCode", () => ({
  useProofCode: () => proofCodeState,
}));
vi.mock("@/hooks/useCreateSubmission", () => ({
  useCreateSubmission: () => submissionState,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

function renderForm(props: Partial<LogFormProps> = {}) {
  return renderToStaticMarkup(
    createElement(LogActivityForm, {
      categories: CATEGORIES,
      initialCategoryId: CATEGORY_ID,
      initialTemplateId: null,
      unavailableTemplateRequested: false,
      userId: "user-id",
      weekly: null,
      ...props,
    }),
  );
}

describe("LogActivityForm", () => {
  beforeEach(() => {
    submissionState.result = null;
    submissionState.error = null;
    submissionState.isSaving = false;
    submissionState.reset.mockReset();
    submissionState.submitSubmission.mockReset();
    proofCodeState.code = "ABC234";
    proofCodeState.isLoading = false;
    proofCodeState.isRestoring = false;
    proofCodeState.error = null;
  });

  it("renders active category data, proof code, and a direct guide link", () => {
    const markup = renderForm();

    expect(markup).toContain(`href="/guides/${CATEGORY_ID}"`);
    expect(markup).toContain("Read the guide");
    expect(markup).toContain("Plastic");
    expect(markup).toContain(`<option value="${CATEGORY_ID}" selected="">Plastic</option>`);
    expect(markup).toContain("cursor-pointer");
    expect(markup.match(/<select\b[^>]*>/)?.[0]).not.toMatch(/\sdisabled(?:\s|=|>)/);
    expect(markup).toContain("ABC234");
    expect(markup).not.toContain("preview");
  });

  it("keeps the form sequence, offers only the current weekly link, and gates submission readiness", () => {
    const markup = renderForm({ initialTemplateId: TEMPLATE_ID, weekly: WEEKLY });

    const categoryPosition = markup.indexOf("Activity category");
    const codePosition = markup.indexOf("One-time proof code");
    const wideShotPosition = markup.indexOf("Wide shot");
    const closeUpPosition = markup.indexOf("Close-up");
    const weeklyPosition = markup.indexOf("This week&#x27;s template");
    const submitPosition = markup.indexOf("Log activity");

    expect(categoryPosition).toBeLessThan(codePosition);
    expect(codePosition).toBeLessThan(wideShotPosition);
    expect(wideShotPosition).toBeLessThan(closeUpPosition);
    expect(closeUpPosition).toBeLessThan(weeklyPosition);
    expect(closeUpPosition).toBeLessThan(submitPosition);
    expect(markup).toContain("Count this activity toward this week&#x27;s template");
    expect(markup).not.toContain('name="templateId"');
    expect(markup).toContain("upload both photos to log this activity.");
    expect(markup).toContain('disabled=""');
  });

  it("does not render a guide link until a category is selected", () => {
    const markup = renderForm({ initialCategoryId: null });

    expect(markup).toContain("Choose an activity category");
    expect(markup).not.toContain("Read the guide");
  });

  it("explains when no active categories are available", () => {
    const markup = renderForm({ categories: [], initialCategoryId: null });

    expect(markup).toContain('disabled=""');
    expect(markup).toContain("No active activity categories are configured");
  });

  it("shows saved-code restoration separately from a new code request", () => {
    proofCodeState.code = null;
    proofCodeState.isLoading = true;
    proofCodeState.isRestoring = true;

    const markup = renderForm();

    expect(markup).toContain("Restoring saved code…");
    expect(markup).not.toContain("Generating…");
  });

  it("shows an accessible indeterminate progress bar while saving", () => {
    submissionState.isSaving = true;

    const markup = renderForm();

    expect(markup).toContain("Saving your activity. Keep this page open.");
    expect(markup).toContain('aria-label="Saving activity"');
    expect(markup).toContain('aria-busy="true"');
  });

  it("shows a retryable submission error without losing the form", () => {
    submissionState.error = {
      code: "PROOF_CODE_INVALID",
      message: "This proof code is invalid or has expired. Get a new code, then try again.",
    };
    const markup = renderForm();

    expect(markup).toContain('role="alert"');
    expect(markup).toContain("Get a new code");
    expect(markup).toContain("Wide shot");
    expect(markup).toContain('disabled=""');
  });

  it("replaces the form with the saved participant-safe result", () => {
    submissionState.result = {
      submissionId: "c4f7fd4d-201c-4c84-9d48-36e5c98697a1",
      status: "UNREVIEWED",
      creditedPoints: 10,
    };
    const markup = renderForm();

    expect(markup).toContain("Activity logged");
    expect(markup).toContain("10 EcoPoints credited to your wallet.");
    expect(markup).not.toContain("One-time proof code");
    expect(markup).not.toContain("auditSelected");
  });
});