type NavigationActions = Readonly<{
  back: () => void;
  replace: (href: string) => void;
}>;

export function returnToPreviousPage(
  navigation: NavigationActions,
  historyLength: number,
  fallbackHref = "/",
): void {
  if (historyLength > 1) {
    navigation.back();
    return;
  }

  navigation.replace(fallbackHref);
}