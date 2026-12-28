export function signInUrl(returnTo?: string): string {
  if (returnTo !== "/log") {
    return "/sign-in";
  }

  return `/sign-in?redirect_url=${encodeURIComponent(returnTo)}`;
}

export function signInRedirectTarget(value: string | string[] | undefined): string {
  return value === "/log" ? "/log" : "/onboarding";
}