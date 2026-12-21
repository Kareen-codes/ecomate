export type OnboardingProtectedRoute = "home" | "onboarding";

export function getAuthenticatedDestination(
  role: "USER" | "ADMIN",
  isOnboarded: boolean,
): "/admin" | "/home" | "/onboarding" {
  if (role === "ADMIN") {
    return "/admin";
  }

  return isOnboarded ? "/home" : "/onboarding";
}

export function getOnboardingRouteRedirect(
  route: OnboardingProtectedRoute,
  isOnboarded: boolean,
): "/home" | "/onboarding" | null {
  if (route === "onboarding" && isOnboarded) {
    return "/home";
  }

  if (route === "home" && !isOnboarded) {
    return "/onboarding";
  }

  return null;
}