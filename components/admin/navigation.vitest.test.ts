import { describe, expect, it } from "vitest";
import { ADMIN_NAV_GROUPS, isAdminNavigationItemActive } from "./navigation";

describe("admin navigation", () => {
  it("groups moderation and operations routes in the documented order", () => {
    expect(ADMIN_NAV_GROUPS.map((group) => group.label)).toEqual([
      "Moderation",
      "Operations",
    ]);
    expect(ADMIN_NAV_GROUPS.flatMap((group) => group.items.map((item) => item.label))).toEqual([
      "Review queue",
      "Appeals",
      "Challenges",
      "Study and export",
    ]);
  });

  it("marks nested admin routes active without matching sibling paths", () => {
    expect(isAdminNavigationItemActive("/admin/review/123", "/admin/review")).toBe(true);
    expect(isAdminNavigationItemActive("/admin/review-archive", "/admin/review")).toBe(false);
  });
});