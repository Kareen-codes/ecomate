import { describe, expect, it, vi } from "vitest";
import { returnToPreviousPage } from "./backNavigation";

describe("returnToPreviousPage", () => {
  it("returns to browser history when a previous page exists", () => {
    const navigation = { back: vi.fn(), replace: vi.fn() };

    returnToPreviousPage(navigation, 2);

    expect(navigation.back).toHaveBeenCalledOnce();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it("uses the fallback route when there is no previous history", () => {
    const navigation = { back: vi.fn(), replace: vi.fn() };

    returnToPreviousPage(navigation, 1);

    expect(navigation.back).not.toHaveBeenCalled();
    expect(navigation.replace).toHaveBeenCalledWith("/");
  });
});