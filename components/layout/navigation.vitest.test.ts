import { describe, expect, it } from "vitest";
import {
  getUserNavigation,
  isNavigationItemActive,
  splitMobileNavigation,
} from "./navigation";

describe("capability-based user navigation", () => {
  it("shows only always-available and provided capabilities in documented order", () => {
    expect(getUserNavigation(["log"]).map(({ label }) => label)).toEqual(["Home", "Log"]);
    expect(
      getUserNavigation(["log", "weekly", "wallet", "rewards", "auction"]).map(
        ({ label }) => label,
      ),
    ).toEqual(["Home", "Log", "Auction", "Wallet", "Rewards"]);
  });

  it("moves navigation beyond the first four into More only when there are over five items", () => {
    const fiveItems = getUserNavigation(["log", "wallet", "rewards", "auction"]);
    const sixItems = getUserNavigation(["log", "challenges", "auction", "wallet", "rewards"]);

    expect(splitMobileNavigation(fiveItems)).toEqual({
      primaryItems: fiveItems,
      moreItems: [],
    });
    expect(splitMobileNavigation(sixItems).primaryItems.map(({ label }) => label)).toEqual([
      "Home",
      "Log",
      "Challenges",
      "Auction",
    ]);
    expect(splitMobileNavigation(sixItems).moreItems.map(({ label }) => label)).toEqual([
      "Wallet",
      "Rewards",
    ]);
  });

  it("marks nested routes active without treating Home as a parent route", () => {
    expect(isNavigationItemActive("/challenges/leaderboard", "/challenges")).toBe(true);
    expect(isNavigationItemActive("/home/extra", "/home")).toBe(false);
  });
});