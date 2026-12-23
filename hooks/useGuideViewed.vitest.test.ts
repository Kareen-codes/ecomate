import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { createGuideViewedReporter } from "./useGuideViewed";

describe("createGuideViewedReporter", () => {
  it("posts one guide_viewed event per category ID", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 200 }));
    const report = createGuideViewedReporter(fetcher);
    const categoryId = randomUUID();

    await Promise.all([report(categoryId), report(categoryId)]);
    await report(randomUUID());

    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      "/api/events",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "guide_viewed", payload: { category: categoryId } }),
      }),
    );
  });
});